import { db } from "@/lib/db"
import { products } from "@/lib/db/schema"
import { getEmbedding } from "@/lib/openai"
import { sql } from "drizzle-orm"
import type { ProductFilters, SearchResult } from "@/types"

// does a cosine similarity search against all product embeddings
// way better than LIKE '%keyword%' — understands context and meaning
export async function vectorSearch(query: string, filters?: ProductFilters, limit = 12): Promise<SearchResult[]> {
  const embedding = await getEmbedding(query)
  const embeddingStr = `[${embedding.join(",")}]`

  // build the WHERE clauses dynamically based on filters
  const conditions: string[] = ["embedding IS NOT NULL"]

  if (filters?.brand?.length) {
    const brands = filters.brand.map((b) => `'${b}'`).join(",")
    conditions.push(`brand IN (${brands})`)
  }
  if (filters?.minPrice !== undefined) {
    conditions.push(`price >= ${filters.minPrice}`)
  }
  if (filters?.maxPrice !== undefined) {
    conditions.push(`price <= ${filters.maxPrice}`)
  }
  if (filters?.minVram !== undefined) {
    conditions.push(`vram >= ${filters.minVram}`)
  }
  if (filters?.inStock !== undefined) {
    conditions.push(`in_stock = ${filters.inStock}`)
  }

  const whereClause = conditions.join(" AND ")

  // cosine distance operator <=> from pgvector
  // lower distance = more similar, so we flip it to a score
  const rows = await db.execute(sql.raw(`
    SELECT
      id, name, brand, model, description, price, image_url,
      vram, tdp, architecture, memory_type, boost_clock,
      cuda_cores, stream_processors, driver_url,
      in_stock, featured, created_at, updated_at,
      1 - (embedding <=> '${embeddingStr}'::vector) AS score
    FROM products
    WHERE ${whereClause}
    ORDER BY embedding <=> '${embeddingStr}'::vector
    LIMIT ${limit}
  `))

  return (rows as unknown as any[]).map((row) => ({
    product: {
      id: row.id,
      name: row.name,
      brand: row.brand,
      model: row.model,
      description: row.description,
      price: row.price,
      imageUrl: row.image_url,
      vram: row.vram,
      tdp: row.tdp,
      architecture: row.architecture,
      memoryType: row.memory_type,
      boostClock: row.boost_clock,
      cudaCores: row.cuda_cores,
      streamProcessors: row.stream_processors,
      driverUrl: row.driver_url,
      inStock: row.in_stock,
      featured: row.featured,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
    },
    score: parseFloat(row.score),
  }))
}

// finds similar products to a given one — used for recommendations
export async function getSimilarProducts(productId: number, limit = 4): Promise<SearchResult[]> {
  const rows = await db.execute(sql.raw(`
    SELECT
      p2.id, p2.name, p2.brand, p2.model, p2.description, p2.price,
      p2.image_url, p2.vram, p2.tdp, p2.architecture, p2.memory_type,
      p2.boost_clock, p2.cuda_cores, p2.stream_processors, p2.driver_url,
      p2.in_stock, p2.featured, p2.created_at, p2.updated_at,
      1 - (p1.embedding <=> p2.embedding) AS score
    FROM products p1, products p2
    WHERE p1.id = ${productId}
      AND p2.id != ${productId}
      AND p1.embedding IS NOT NULL
      AND p2.embedding IS NOT NULL
    ORDER BY p1.embedding <=> p2.embedding
    LIMIT ${limit}
  `))

  return (rows as unknown as any[]).map((row) => ({
    product: {
      id: row.id,
      name: row.name,
      brand: row.brand,
      model: row.model,
      description: row.description,
      price: row.price,
      imageUrl: row.image_url,
      vram: row.vram,
      tdp: row.tdp,
      architecture: row.architecture,
      memoryType: row.memory_type,
      boostClock: row.boost_clock,
      cudaCores: row.cuda_cores,
      streamProcessors: row.stream_processors,
      driverUrl: row.driver_url,
      inStock: row.in_stock,
      featured: row.featured,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
    },
    score: parseFloat(row.score),
  }))
}
