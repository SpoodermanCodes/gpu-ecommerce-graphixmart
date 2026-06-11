import { NextRequest, NextResponse } from "next/server"
import { MOCK_PRODUCTS } from "@/lib/db/mock"

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const brands = searchParams.getAll("brand")
    const minPrice = searchParams.get("minPrice")
    const maxPrice = searchParams.get("maxPrice")
    const minVram = searchParams.get("minVram")
    const inStock = searchParams.get("inStock")
    const featured = searchParams.get("featured")

    let results = [...MOCK_PRODUCTS]

    if (brands.length) results = results.filter((p) => brands.includes(p.brand))
    if (minPrice) results = results.filter((p) => p.price >= parseFloat(minPrice))
    if (maxPrice) results = results.filter((p) => p.price <= parseFloat(maxPrice))
    if (minVram) results = results.filter((p) => p.vram >= parseInt(minVram))
    if (inStock === "true") results = results.filter((p) => p.inStock)
    if (featured === "true") results = results.filter((p) => p.featured)

    return NextResponse.json(results)
  } catch (err) {
    console.error("[GET /api/products]", err)
    return NextResponse.json({ error: "Failed to fetch products" }, { status: 500 })
  }
}
