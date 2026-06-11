import { Suspense } from "react"
import { db } from "@/lib/db"
import { products, priceHistory } from "@/lib/db/schema"
import { vectorSearch } from "@/lib/search/vector"
import { ProductCard } from "@/components/products/ProductCard"
import { ProductFilters } from "@/components/products/ProductFilters"
import { and, gte, lte, inArray, eq } from "drizzle-orm"
import type { ProductFilters as FilterType } from "@/types"

interface ProductsPageProps {
  searchParams: {
    q?: string
    brand?: string | string[]
    minPrice?: string
    maxPrice?: string
    minVram?: string
    inStock?: string
  }
}

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  const query = searchParams.q
  const brands = searchParams.brand
    ? Array.isArray(searchParams.brand)
      ? searchParams.brand
      : [searchParams.brand]
    : []

  const filters: FilterType = {
    brand: brands.length ? brands : undefined,
    minPrice: searchParams.minPrice ? parseFloat(searchParams.minPrice) : undefined,
    maxPrice: searchParams.maxPrice ? parseFloat(searchParams.maxPrice) : undefined,
    minVram: searchParams.minVram ? parseInt(searchParams.minVram) : undefined,
    inStock: searchParams.inStock === "true" ? true : undefined,
  }

  let productList: { product: any; score?: number }[] = []

  if (query) {
    // semantic vector search — understands meaning not just keywords
    const results = await vectorSearch(query, filters)
    productList = results.map((r) => ({ product: r.product, score: r.score }))
  } else {
    // plain filtered listing
    const conditions = []
    if (filters.brand?.length) conditions.push(inArray(products.brand, filters.brand))
    if (filters.minPrice !== undefined) conditions.push(gte(products.price, filters.minPrice))
    if (filters.maxPrice !== undefined) conditions.push(lte(products.price, filters.maxPrice))
    if (filters.minVram !== undefined) conditions.push(gte(products.vram, filters.minVram))
    if (filters.inStock) conditions.push(eq(products.inStock, true))

    const rows = await db
      .select()
      .from(products)
      .where(conditions.length ? and(...conditions) : undefined)

    productList = rows.map((p) => ({ product: p }))
  }

  // fetch price histories for display
  const histories = await Promise.all(
    productList.slice(0, 20).map(({ product }) =>
      db
        .select({ price: priceHistory.price, recordedAt: priceHistory.recordedAt })
        .from(priceHistory)
        .where(eq(priceHistory.productId, product.id))
        .orderBy(priceHistory.recordedAt)
        .then((rows) => ({ id: product.id, rows }))
    )
  )
  const historyMap = Object.fromEntries(histories.map((h) => [h.id, h.rows]))

  return (
    <div className="flex gap-8">
      <Suspense>
        <ProductFilters />
      </Suspense>

      <div className="flex-1 flex flex-col gap-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-zinc-100">
              {query ? `Results for "${query}"` : "All GPUs"}
            </h1>
            <p className="text-sm text-zinc-500 mt-0.5">
              {productList.length} {productList.length === 1 ? "result" : "results"}
              {query && " — semantic search"}
            </p>
          </div>
        </div>

        {productList.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-20 text-zinc-500">
            <p className="text-lg">No GPUs found</p>
            <p className="text-sm">Try adjusting your filters or search query</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {productList.map(({ product, score }) => (
              <ProductCard
                key={product.id}
                product={product}
                priceHistory={historyMap[product.id] ?? []}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
