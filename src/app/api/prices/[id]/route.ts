import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"
import { priceHistory } from "@/lib/db/schema"
import { redis, CACHE_KEYS, CACHE_TTL } from "@/lib/redis"
import { eq, asc } from "drizzle-orm"

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const id = parseInt(params.id)
    if (isNaN(id)) return NextResponse.json({ error: "Invalid ID" }, { status: 400 })

    const cached = await redis.get(CACHE_KEYS.priceHistory(id))
    if (cached) return NextResponse.json(cached)

    const history = await db
      .select({ price: priceHistory.price, recordedAt: priceHistory.recordedAt })
      .from(priceHistory)
      .where(eq(priceHistory.productId, id))
      .orderBy(asc(priceHistory.recordedAt))

    await redis.setex(CACHE_KEYS.priceHistory(id), CACHE_TTL.priceHistory, history)
    return NextResponse.json(history)
  } catch (err) {
    console.error("[GET /api/prices/[id]]", err)
    return NextResponse.json({ error: "Failed to fetch price history" }, { status: 500 })
  }
}
