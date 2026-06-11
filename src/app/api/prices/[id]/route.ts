import { NextRequest, NextResponse } from "next/server"
import { getMockPriceHistory } from "@/lib/db/mock"

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id: rawId } = await params
    const id = parseInt(rawId)
    if (isNaN(id)) return NextResponse.json({ error: "Invalid ID" }, { status: 400 })

    const history = getMockPriceHistory(id)
    return NextResponse.json(history)
  } catch (err) {
    console.error("[GET /api/prices/[id]]", err)
    return NextResponse.json({ error: "Failed to fetch price history" }, { status: 500 })
  }
}
