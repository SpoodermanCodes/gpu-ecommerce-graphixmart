import { inngest } from "./inngest"
import { db } from "@/lib/db"
import { products, priceHistory } from "@/lib/db/schema"
import { getEmbedding, buildProductEmbeddingText } from "@/lib/openai"
import { redis, CACHE_KEYS } from "@/lib/redis"
import { eq } from "drizzle-orm"

// runs every 6 hours — snapshots current prices into price_history
export const priceCronJob = inngest.createFunction(
  {
    id: "price-snapshot-cron",
    name: "Price Snapshot",
    triggers: [{ cron: "0 */6 * * *" }],
  },
  async ({ step }: { step: any }) => {
    const allProducts = await step.run("fetch-products", () =>
      db.select({ id: products.id, price: products.price }).from(products)
    )

    await step.run("insert-snapshots", () =>
      db.insert(priceHistory).values(
        allProducts.map((p: { id: number; price: number }) => ({
          productId: p.id,
          price: p.price,
        }))
      )
    )

    await step.run("bust-cache", async () => {
      for (const p of allProducts) {
        await redis.del(CACHE_KEYS.priceHistory(p.id))
      }
    })

    return { snapshotted: allProducts.length }
  }
)

// triggered when a new product is created — generates and stores its embedding
export const generateEmbeddingJob = inngest.createFunction(
  {
    id: "generate-product-embedding",
    name: "Generate Product Embedding",
    triggers: [{ event: "product/created" }],
  },
  async ({ event, step }: { event: any; step: any }) => {
    const productId: number = event.data.productId

    const product = await step.run("fetch-product", () =>
      db.query.products.findFirst({ where: eq(products.id, productId) })
    )

    if (!product) throw new Error(`Product ${productId} not found`)

    const text = buildProductEmbeddingText(product)
    const embedding = await step.run("generate-embedding", () => getEmbedding(text))

    await step.run("save-embedding", () =>
      db
        .update(products)
        .set({ embedding: embedding as any })
        .where(eq(products.id, productId))
    )

    await step.run("bust-cache", () => redis.del(CACHE_KEYS.product(productId)))

    return { productId, embeddingLength: embedding.length }
  }
)

export const functions = [priceCronJob, generateEmbeddingJob]
