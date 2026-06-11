import OpenAI from "openai"

if (!process.env.OPENAI_API_KEY) {
  throw new Error("OPENAI_API_KEY is not set")
}

export const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })

// generates an embedding vector for a given text
// we use text-embedding-3-small — cheap (~$0.00002/1k tokens) and fast
export async function getEmbedding(text: string): Promise<number[]> {
  const res = await openai.embeddings.create({
    model: "text-embedding-3-small",
    input: text,
  })
  return res.data[0].embedding
}

// builds the text we embed for each product
// richer text = better search results
export function buildProductEmbeddingText(product: {
  name: string
  brand: string
  description: string
  architecture: string | null
  vram: number
  memoryType: string | null
}): string {
  return [
    product.name,
    product.brand,
    product.description,
    product.architecture ? `Architecture: ${product.architecture}` : "",
    `${product.vram}GB VRAM`,
    product.memoryType ?? "",
  ]
    .filter(Boolean)
    .join(". ")
}
