import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"
import { products } from "@/lib/db/schema"
import { redis, CACHE_KEYS, CACHE_TTL } from "@/lib/redis"
import { eq } from "drizzle-orm"

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const id = parseInt(params.id)
    if (isNaN(id)) return NextResponse.json({ error: "Invalid ID" }, { status: 400 })

    const cached = await redis.get(CACHE_KEYS.product(id))
    if (cached) return NextResponse.json(cached)

    const product = await db.query.products.findFirst({
      where: eq(products.id, id),
    })

    if (!product) return NextResponse.json({ error: "Product not found" }, { status: 404 })

    await redis.setex(CACHE_KEYS.product(id), CACHE_TTL.products, product)
    return NextResponse.json(product)
  } catch (err) {
    console.error("[GET /api/products/[id]]", err)
    return NextResponse.json({ error: "Failed to fetch product" }, { status: 500 })
  }
}
