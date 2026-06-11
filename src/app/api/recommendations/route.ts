import { NextRequest, NextResponse } from "next/server"
import { getSimilarProducts } from "@/lib/search/vector"

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const productId = searchParams.get("id")

    if (!productId) return NextResponse.json({ error: "Missing product id" }, { status: 400 })

    const id = parseInt(productId)
    if (isNaN(id)) return NextResponse.json({ error: "Invalid id" }, { status: 400 })

    const results = await getSimilarProducts(id)
    return NextResponse.json(results)
  } catch (err) {
    console.error("[GET /api/recommendations]", err)
    return NextResponse.json({ error: "Failed to get recommendations" }, { status: 500 })
  }
}
