import { Redis } from "@upstash/redis"

if (!process.env.UPSTASH_REDIS_REST_URL || !process.env.UPSTASH_REDIS_REST_TOKEN) {
  throw new Error("Upstash Redis env vars are not set")
}

export const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL,
  token: process.env.UPSTASH_REDIS_REST_TOKEN,
})

export const CACHE_KEYS = {
  allProducts: "products:all",
  product: (id: number) => `products:${id}`,
  priceHistory: (id: number) => `prices:${id}`,
  featured: "products:featured",
} as const

export const CACHE_TTL = {
  products: 60 * 5,    // 5 minutes
  priceHistory: 60 * 60, // 1 hour — prices don't change that often
} as const
