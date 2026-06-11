import { NextRequest, NextResponse } from "next/server"
import { vectorSearch } from "@/lib/search/vector"
import type { ProductFilters } from "@/types"

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const query = searchParams.get("q")

    if (!query || query.trim().length < 2) {
      return NextResponse.json({ error: "Query too short" }, { status: 400 })
    }

    const filters: ProductFilters = {}
    const brands = searchParams.getAll("brand")
    if (brands.length) filters.brand = brands
    if (searchParams.get("minPrice")) filters.minPrice = parseFloat(searchParams.get("minPrice")!)
    if (searchParams.get("maxPrice")) filters.maxPrice = parseFloat(searchParams.get("maxPrice")!)
    if (searchParams.get("minVram")) filters.minVram = parseInt(searchParams.get("minVram")!)
    if (searchParams.get("inStock")) filters.inStock = searchParams.get("inStock") === "true"

    const results = await vectorSearch(query, filters)
    return NextResponse.json(results)
  } catch (err) {
    console.error("[GET /api/search]", err)
    return NextResponse.json({ error: "Search failed" }, { status: 500 })
  }
}
