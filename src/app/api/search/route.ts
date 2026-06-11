import { NextRequest, NextResponse } from "next/server"
import { mockSearch } from "@/lib/db/mock"

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const query = searchParams.get("q")

    if (!query || query.trim().length < 2) {
      return NextResponse.json({ error: "Query too short" }, { status: 400 })
    }

    const brands = searchParams.getAll("brand")
    const results = mockSearch(query, {
      brand: brands.length ? brands : undefined,
      minPrice: searchParams.get("minPrice") ? parseFloat(searchParams.get("minPrice")!) : undefined,
      maxPrice: searchParams.get("maxPrice") ? parseFloat(searchParams.get("maxPrice")!) : undefined,
      minVram: searchParams.get("minVram") ? parseInt(searchParams.get("minVram")!) : undefined,
      inStock: searchParams.get("inStock") === "true" ? true : undefined,
    })

    return NextResponse.json(results)
  } catch (err) {
    console.error("[GET /api/search]", err)
    return NextResponse.json({ error: "Search failed" }, { status: 500 })
  }
}
