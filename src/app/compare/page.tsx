"use client"

import { useState, useEffect, Suspense } from "react"
import { useSearchParams } from "next/navigation"
import { CompareChart } from "@/components/products/CompareChart"
import { Badge } from "@/components/ui/Badge"
import { formatPrice } from "@/lib/utils"
import { X, Plus } from "lucide-react"
import type { Product } from "@/types"

function CompareContent() {
  const searchParams = useSearchParams()
  const [selected, setSelected] = useState<Product[]>([])
  const [allProducts, setAllProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch("/api/products")
      .then((r) => r.json())
      .then((data: Product[]) => {
        setAllProducts(data)
        // pre-select any ids from the URL
        const ids = searchParams.getAll("ids").map(Number)
        if (ids.length) setSelected(data.filter((p) => ids.includes(p.id)).slice(0, 4))
        setLoading(false)
      })
  }, [searchParams])

  function addProduct(product: Product) {
    if (selected.length >= 4 || selected.find((p) => p.id === product.id)) return
    setSelected((prev) => [...prev, product])
  }

  function removeProduct(id: number) {
    setSelected((prev) => prev.filter((p) => p.id !== id))
  }

  const specKeys = [
    { label: "Price", render: (p: Product) => formatPrice(p.price) },
    { label: "VRAM", render: (p: Product) => `${p.vram}GB` },
    { label: "Architecture", render: (p: Product) => p.architecture ?? "—" },
    { label: "Memory Type", render: (p: Product) => p.memoryType ?? "—" },
    { label: "Boost Clock", render: (p: Product) => p.boostClock ? `${p.boostClock} GHz` : "—" },
    { label: "TDP", render: (p: Product) => p.tdp ? `${p.tdp}W` : "—" },
    { label: "CUDA / Shaders", render: (p: Product) => String(p.cudaCores ?? p.streamProcessors ?? "—") },
    { label: "In Stock", render: (p: Product) => p.inStock ? "✓" : "✗" },
  ]

  const available = allProducts.filter((p) => !selected.find((s) => s.id === p.id))

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-3xl font-bold text-zinc-100">Compare GPUs</h1>
        <p className="mt-1 text-zinc-400">Select up to 4 GPUs to compare specs and price history</p>
      </div>

      {/* selected cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {selected.map((p) => (
          <div key={p.id} className="relative rounded-xl border border-zinc-700 bg-zinc-900 p-4 flex flex-col gap-2">
            <button
              onClick={() => removeProduct(p.id)}
              className="absolute top-3 right-3 text-zinc-500 hover:text-zinc-300"
            >
              <X className="size-4" />
            </button>
            <Badge variant={p.brand === "NVIDIA" ? "nvidia" : p.brand === "AMD" ? "amd" : "intel"}>
              {p.brand}
            </Badge>
            <p className="font-semibold text-zinc-100 text-sm leading-tight pr-5">{p.name}</p>
            <p className="text-lg font-bold text-violet-400">{formatPrice(p.price)}</p>
          </div>
        ))}

        {selected.length < 4 && !loading && (
          <div className="rounded-xl border border-dashed border-zinc-700 p-4 flex flex-col gap-2">
            <p className="text-xs text-zinc-500 font-medium">Add GPU</p>
            <select
              onChange={(e) => {
                const p = allProducts.find((p) => p.id === parseInt(e.target.value))
                if (p) addProduct(p)
                e.target.value = ""
              }}
              className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-2 py-1.5 text-sm text-zinc-300 focus:outline-none focus:ring-1 focus:ring-violet-500"
              defaultValue=""
            >
              <option value="" disabled>Select a GPU...</option>
              {available.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>
        )}
      </div>

      {selected.length >= 2 && (
        <>
          {/* price comparison chart */}
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6 flex flex-col gap-4">
            <h2 className="font-semibold text-zinc-100">Price History Comparison</h2>
            <CompareChart products={selected} />
          </div>

          {/* spec table */}
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900 overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-zinc-800">
                  <th className="px-4 py-3 text-left text-xs font-medium text-zinc-500 uppercase tracking-wider w-36">Spec</th>
                  {selected.map((p) => (
                    <th key={p.id} className="px-4 py-3 text-left font-semibold text-zinc-100">{p.name}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {specKeys.map(({ label, render }, i) => (
                  <tr key={label} className={i % 2 === 0 ? "bg-zinc-900" : "bg-zinc-800/40"}>
                    <td className="px-4 py-3 text-zinc-500">{label}</td>
                    {selected.map((p) => (
                      <td key={p.id} className="px-4 py-3 text-zinc-100 font-medium">{render(p)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {selected.length < 2 && !loading && (
        <div className="flex flex-col items-center gap-2 py-16 text-zinc-500">
          <Plus className="size-8" />
          <p>Select at least 2 GPUs to start comparing</p>
        </div>
      )}
    </div>
  )
}

export default function ComparePage() {
  return (
    <Suspense>
      <CompareContent />
    </Suspense>
  )
}
