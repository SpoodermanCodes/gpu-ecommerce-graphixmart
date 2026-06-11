import { inngest } from "./inngest"
import { db } from "@/lib/db"
import { products, priceHistory } from "@/lib/db/schema"
import { getEmbedding, buildProductEmbeddingText } from "@/lib/openai"
import { redis, CACHE_KEYS } from "@/lib/redis"
import { eq } from "drizzle-orm"

// runs every 6 hours — snapshots current prices into price_history
// this is what powers the price history charts
export const priceCronJob = inngest.createFunction(
  { id: "price-snapshot-cron", name: "Price Snapshot" },
  { cron: "0 */6 * * *" }, // every 6 hours
  async ({ step }) => {
    const allProducts = await step.run("fetch-products", () =>
      db.select({ id: products.id, price: products.price }).from(products)
    )

    // insert a price snapshot for every product
    await step.run("insert-snapshots", () =>
      db.insert(priceHistory).values(
        allProducts.map((p) => ({ productId: p.id, price: p.price }))
      )
    )

    // bust the price history cache so charts reload fresh data
    await step.run("bust-cache", async () => {
      for (const p of allProducts) {
        await redis.del(CACHE_KEYS.priceHistory(p.id))
      }
    })

    return { snapshotted: allProducts.length }
  }
)

// triggered when a new product is created
// generates and stores its embedding so it shows up in vector search
export const generateEmbeddingJob = inngest.createFunction(
  { id: "generate-product-embedding", name: "Generate Product Embedding" },
  { event: "product/created" },
  async ({ event, step }) => {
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

    // clear product cache so it returns with embedding data
    await step.run("bust-cache", () => redis.del(CACHE_KEYS.product(productId)))

    return { productId, embeddingLength: embedding.length }
  }
)

export const functions = [priceCronJob, generateEmbeddingJob]
