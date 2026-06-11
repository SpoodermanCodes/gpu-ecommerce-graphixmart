import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"
import { products } from "@/lib/db/schema"
import { redis, CACHE_KEYS, CACHE_TTL } from "@/lib/redis"
import { and, gte, lte, inArray, eq } from "drizzle-orm"

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const brand = searchParams.getAll("brand")
    const minPrice = searchParams.get("minPrice")
    const maxPrice = searchParams.get("maxPrice")
    const minVram = searchParams.get("minVram")
    const inStock = searchParams.get("inStock")
    const featured = searchParams.get("featured")

    // only cache when no filters applied (the generic product listing)
    const isUnfiltered = !brand.length && !minPrice && !maxPrice && !minVram && !inStock

    if (isUnfiltered) {
      const cacheKey = featured ? CACHE_KEYS.featured : CACHE_KEYS.allProducts
      const cached = await redis.get(cacheKey)
      if (cached) return NextResponse.json(cached)
    }

    const conditions = []
    if (brand.length) conditions.push(inArray(products.brand, brand))
    if (minPrice) conditions.push(gte(products.price, parseFloat(minPrice)))
    if (maxPrice) conditions.push(lte(products.price, parseFloat(maxPrice)))
    if (minVram) conditions.push(gte(products.vram, parseInt(minVram)))
    if (inStock === "true") conditions.push(eq(products.inStock, true))
    if (featured === "true") conditions.push(eq(products.featured, true))

    const result = await db
      .select()
      .from(products)
      .where(conditions.length ? and(...conditions) : undefined)
      .orderBy(products.createdAt)

    if (isUnfiltered) {
      const cacheKey = featured ? CACHE_KEYS.featured : CACHE_KEYS.allProducts
      await redis.setex(cacheKey, CACHE_TTL.products, result)
    }

    return NextResponse.json(result)
  } catch (err) {
    console.error("[GET /api/products]", err)
    return NextResponse.json({ error: "Failed to fetch products" }, { status: 500 })
  }
}
