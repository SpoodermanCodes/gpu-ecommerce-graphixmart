// in-memory mock of the Redis client — same interface as @upstash/redis
// swap back to the real client once you have Upstash credentials

const store = new Map<string, { value: any; expiresAt: number | null }>()

function isExpired(entry: { expiresAt: number | null }) {
  return entry.expiresAt !== null && Date.now() > entry.expiresAt
}

export const redis = {
  async get(key: string) {
    const entry = store.get(key)
    if (!entry || isExpired(entry)) return null
    return entry.value
  },
  async set(key: string, value: any) {
    store.set(key, { value, expiresAt: null })
    return "OK"
  },
  async setex(key: string, ttl: number, value: any) {
    store.set(key, { value, expiresAt: Date.now() + ttl * 1000 })
    return "OK"
  },
  async del(key: string) {
    store.delete(key)
    return 1
  },
}

export const CACHE_KEYS = {
  allProducts: "products:all",
  product: (id: number) => `products:${id}`,
  priceHistory: (id: number) => `prices:${id}`,
  featured: "products:featured",
} as const

export const CACHE_TTL = {
  products: 60 * 5,
  priceHistory: 60 * 60,
} as const
