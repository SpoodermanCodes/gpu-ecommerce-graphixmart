import { NextRequest, NextResponse } from "next/server"
import { MOCK_PRODUCTS } from "@/lib/db/mock"

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id: rawId } = await params
    const id = parseInt(rawId)
    if (isNaN(id)) return NextResponse.json({ error: "Invalid ID" }, { status: 400 })

    const product = MOCK_PRODUCTS.find((p) => p.id === id)
    if (!product) return NextResponse.json({ error: "Product not found" }, { status: 404 })

    return NextResponse.json(product)
  } catch (err) {
    console.error("[GET /api/products/[id]]", err)
    return NextResponse.json({ error: "Failed to fetch product" }, { status: 500 })
  }
}
