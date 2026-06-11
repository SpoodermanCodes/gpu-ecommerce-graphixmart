"use client"

import { useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/Button"
import { SlidersHorizontal, X } from "lucide-react"

const BRANDS = ["NVIDIA", "AMD", "Intel"]
const VRAM_OPTIONS = [4, 8, 12, 16, 24]

export function ProductFilters() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const [brands, setBrands] = useState<string[]>(searchParams.getAll("brand"))
  const [minPrice, setMinPrice] = useState(searchParams.get("minPrice") ?? "")
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") ?? "")
  const [minVram, setMinVram] = useState(searchParams.get("minVram") ?? "")
  const [inStock, setInStock] = useState(searchParams.get("inStock") === "true")

  function applyFilters() {
    const params = new URLSearchParams()
    brands.forEach((b) => params.append("brand", b))
    if (minPrice) params.set("minPrice", minPrice)
    if (maxPrice) params.set("maxPrice", maxPrice)
    if (minVram) params.set("minVram", minVram)
    if (inStock) params.set("inStock", "true")
    router.push(`/products?${params.toString()}`)
  }

  function clearFilters() {
    setBrands([])
    setMinPrice("")
    setMaxPrice("")
    setMinVram("")
    setInStock(false)
    router.push("/products")
  }

  const toggleBrand = (brand: string) =>
    setBrands((prev) => (prev.includes(brand) ? prev.filter((b) => b !== brand) : [...prev, brand]))

  const hasFilters = brands.length > 0 || minPrice || maxPrice || minVram || inStock

  return (
    <aside className="w-64 shrink-0">
      <div className="sticky top-4 rounded-xl border border-zinc-800 bg-zinc-900 p-4 flex flex-col gap-5">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-2 font-semibold text-zinc-100">
            <SlidersHorizontal className="size-4" /> Filters
          </span>
          {hasFilters && (
            <button onClick={clearFilters} className="text-xs text-zinc-400 hover:text-zinc-100 flex items-center gap-1">
              <X className="size-3" /> Clear
            </button>
          )}
        </div>

        {/* brand */}
        <div className="flex flex-col gap-2">
          <p className="text-xs font-medium text-zinc-400 uppercase tracking-wider">Brand</p>
          {BRANDS.map((brand) => (
            <label key={brand} className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={brands.includes(brand)}
                onChange={() => toggleBrand(brand)}
                className="rounded border-zinc-600 bg-zinc-800 text-violet-500 focus:ring-violet-500"
              />
              <span className="text-sm text-zinc-300">{brand}</span>
            </label>
          ))}
        </div>

        {/* price range */}
        <div className="flex flex-col gap-2">
          <p className="text-xs font-medium text-zinc-400 uppercase tracking-wider">Price Range</p>
          <div className="flex gap-2">
            <input
              type="number"
              placeholder="Min"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-2 py-1.5 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:ring-1 focus:ring-violet-500"
            />
            <input
              type="number"
              placeholder="Max"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-2 py-1.5 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:ring-1 focus:ring-violet-500"
            />
          </div>
        </div>

        {/* vram */}
        <div className="flex flex-col gap-2">
          <p className="text-xs font-medium text-zinc-400 uppercase tracking-wider">Min VRAM</p>
          <div className="flex flex-wrap gap-1.5">
            {VRAM_OPTIONS.map((v) => (
              <button
                key={v}
                onClick={() => setMinVram(minVram === String(v) ? "" : String(v))}
                className={`rounded-md border px-2 py-1 text-xs transition-colors ${
                  minVram === String(v)
                    ? "border-violet-500 bg-violet-500/10 text-violet-300"
                    : "border-zinc-700 text-zinc-400 hover:border-zinc-500"
                }`}
              >
                {v}GB
              </button>
            ))}
          </div>
        </div>

        {/* in stock */}
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={inStock}
            onChange={(e) => setInStock(e.target.checked)}
            className="rounded border-zinc-600 bg-zinc-800 text-violet-500 focus:ring-violet-500"
          />
          <span className="text-sm text-zinc-300">In Stock Only</span>
        </label>

        <Button onClick={applyFilters} className="w-full">Apply Filters</Button>
      </div>
    </aside>
  )
}
