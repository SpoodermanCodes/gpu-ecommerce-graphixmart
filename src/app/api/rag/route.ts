import { NextRequest, NextResponse } from "next/server"
import { MOCK_PRODUCTS, mockSearch } from "@/lib/db/mock"

export async function POST(req: NextRequest) {
  try {
    const { question } = await req.json()

    if (!question || typeof question !== "string" || question.trim().length < 3) {
      return NextResponse.json({ error: "Invalid question" }, { status: 400 })
    }

    // in demo mode: do a keyword search and return a canned response
    const results = mockSearch(question, {}).slice(0, 3)
    const sources = results.map((r) => ({ id: r.product.id, name: r.product.name, price: r.product.price }))

    const answer = sources.length > 0
      ? `Based on your question, here are some GPUs worth looking at: ${sources.map((s) => s.name).join(", ")}. Connect your OpenAI API key to get a real AI-powered answer with full spec analysis.`
      : "I couldn't find a match for that in the catalog. Try searching for a brand, use case, or price range. Connect your OpenAI API key to enable full semantic search."

    return NextResponse.json({ answer, sources })
  } catch (err) {
    console.error("[POST /api/rag]", err)
    return NextResponse.json({ error: "Assistant failed" }, { status: 500 })
  }
}
