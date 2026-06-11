import { NextRequest, NextResponse } from "next/server"
import { MOCK_PRODUCTS } from "@/lib/db/mock"

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const productId = searchParams.get("id")

    if (!productId) return NextResponse.json({ error: "Missing product id" }, { status: 400 })

    const id = parseInt(productId)
    if (isNaN(id)) return NextResponse.json({ error: "Invalid id" }, { status: 400 })

    const target = MOCK_PRODUCTS.find((p) => p.id === id)
    if (!target) return NextResponse.json([])

    // find similar products: same brand or similar price range, exclude self
    const similar = MOCK_PRODUCTS
      .filter((p) => p.id !== id)
      .map((p) => ({
        product: p,
        score: (p.brand === target.brand ? 0.3 : 0) +
               (1 - Math.abs(p.price - target.price) / 2000) * 0.7,
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 4)

    return NextResponse.json(similar)
  } catch (err) {
    console.error("[GET /api/recommendations]", err)
    return NextResponse.json({ error: "Failed to get recommendations" }, { status: 500 })
  }
}
