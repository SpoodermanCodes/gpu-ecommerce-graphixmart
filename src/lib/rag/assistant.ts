import { openai, getEmbedding } from "@/lib/openai"
import { db } from "@/lib/db"
import { sql } from "drizzle-orm"
import type { RAGResponse } from "@/types"

// this is the RAG pipeline:
// 1. embed the user's question
// 2. find the most semantically relevant GPUs from the DB
// 3. pass those as context to GPT
// 4. return GPT's answer + which products it used
export async function askGPUAssistant(question: string): Promise<RAGResponse> {
  const embedding = await getEmbedding(question)
  const embeddingStr = `[${embedding.join(",")}]`

  // retrieve top 5 most relevant GPUs for this question
  const relevantGPUs = await db.execute(sql.raw(`
    SELECT id, name, brand, model, description, price, vram, tdp,
           architecture, memory_type, boost_clock, cuda_cores, stream_processors
    FROM products
    WHERE embedding IS NOT NULL
    ORDER BY embedding <=> '${embeddingStr}'::vector
    LIMIT 5
  `))

  const gpus = relevantGPUs as unknown as any[]

  if (gpus.length === 0) {
    return {
      answer: "I don't have enough product data to answer that yet. Try again after the catalog is seeded.",
      sources: [],
    }
  }

  // build context block from retrieved GPUs
  const context = gpus
    .map((g, i) =>
      `GPU ${i + 1}: ${g.name} (${g.brand})
  - Price: $${g.price}
  - VRAM: ${g.vram}GB ${g.memory_type ?? ""}
  - Architecture: ${g.architecture ?? "N/A"}
  - TDP: ${g.tdp ?? "N/A"}W
  - Boost Clock: ${g.boost_clock ?? "N/A"}GHz
  - ${g.cuda_cores ? `CUDA Cores: ${g.cuda_cores}` : g.stream_processors ? `Stream Processors: ${g.stream_processors}` : ""}
  - ${g.description}`
    )
    .join("\n\n")

  const completion = await openai.chat.completions.create({
    model: "gpt-4o-mini", // cheap and smart enough for this
    messages: [
      {
        role: "system",
        content: `You are a GPU expert helping customers pick the right graphics card.
Answer based ONLY on the provided GPU data. Be direct, specific, and mention prices.
If asked for a recommendation, pick one and explain why briefly. Keep answers under 150 words.`,
      },
      {
        role: "user",
        content: `Here are some GPUs from our store:\n\n${context}\n\nQuestion: ${question}`,
      },
    ],
    temperature: 0.3, // low temp = more factual, less hallucination
    max_tokens: 300,
  })

  return {
    answer: completion.choices[0].message.content ?? "Sorry, I couldn't generate a response.",
    sources: gpus.map((g) => ({ id: g.id, name: g.name, price: g.price })),
  }
}
