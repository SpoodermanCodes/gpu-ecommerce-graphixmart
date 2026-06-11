"use client"

import { useState, useEffect, Suspense } from "react"
import { useSearchParams } from "next/navigation"
import { ProductCard } from "@/components/products/ProductCard"
import { ProductFilters } from "@/components/products/ProductFilters"
import { MOCK_PRODUCTS, getMockPriceHistory, mockSearch } from "@/lib/db/mock"
import type { Product } from "@/types"

function ProductsContent() {
  const searchParams = useSearchParams()
  const query = searchParams.get("q")
  const brands = searchParams.getAll("brand")
  const minPrice = searchParams.get("minPrice")
  const maxPrice = searchParams.get("maxPrice")
  const minVram = searchParams.get("minVram")
  const inStock = searchParams.get("inStock")

  const filters = {
    brand: brands.length ? brands : undefined,
    minPrice: minPrice ? parseFloat(minPrice) : undefined,
    maxPrice: maxPrice ? parseFloat(maxPrice) : undefined,
    minVram: minVram ? parseInt(minVram) : undefined,
    inStock: inStock === "true" ? true : undefined,
  }

  let productList: { product: Product; score?: number }[]

  if (query) {
    productList = mockSearch(query, filters)
  } else {
    let results = [...MOCK_PRODUCTS]
    if (filters.brand?.length) results = results.filter((p) => filters.brand!.includes(p.brand))
    if (filters.minPrice !== undefined) results = results.filter((p) => p.price >= filters.minPrice!)
    if (filters.maxPrice !== undefined) results = results.filter((p) => p.price <= filters.maxPrice!)
    if (filters.minVram !== undefined) results = results.filter((p) => p.vram >= filters.minVram!)
    if (filters.inStock) results = results.filter((p) => p.inStock)
    productList = results.map((p) => ({ product: p }))
  }

  return (
    <div className="flex gap-8">
      <ProductFilters />
      <div className="flex-1 flex flex-col gap-6">
        <div>
          <h1 className="text-2xl font-bold text-zinc-100">
            {query ? `Results for "${query}"` : "All GPUs"}
          </h1>
          <p className="text-sm text-zinc-500 mt-0.5">
            {productList.length} {productList.length === 1 ? "result" : "results"}
            {query && " — keyword search"}
          </p>
        </div>

        {productList.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-20 text-zinc-500">
            <p className="text-lg">No GPUs found</p>
            <p className="text-sm">Try adjusting your filters or search query</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {productList.map(({ product }) => (
              <ProductCard
                key={product.id}
                product={product}
                priceHistory={getMockPriceHistory(product.id)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default function ProductsPage() {
  return (
    <Suspense>
      <ProductsContent />
    </Suspense>
  )
}
