import { NextRequest, NextResponse } from "next/server"
import { askGPUAssistant } from "@/lib/rag/assistant"

export async function POST(req: NextRequest) {
  try {
    const { question } = await req.json()

    if (!question || typeof question !== "string" || question.trim().length < 3) {
      return NextResponse.json({ error: "Invalid question" }, { status: 400 })
    }

    const response = await askGPUAssistant(question.trim())
    return NextResponse.json(response)
  } catch (err) {
    console.error("[POST /api/rag]", err)
    return NextResponse.json({ error: "Assistant failed" }, { status: 500 })
  }
}
