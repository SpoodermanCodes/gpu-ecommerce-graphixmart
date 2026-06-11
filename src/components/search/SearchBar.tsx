"use client"

import { useState, useRef, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Search, X, Loader2 } from "lucide-react"
import Link from "next/link"
import { formatPrice } from "@/lib/utils"
import type { SearchResult } from "@/types"

export function SearchBar() {
  const [query, setQuery] = useState("")
  const [results, setResults] = useState<SearchResult[]>([])
  const [loading, setLoading] = useState(false)
  const [open, setOpen] = useState(false)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const router = useRouter()

  useEffect(() => {
    if (query.trim().length < 2) {
      setResults([])
      setOpen(false)
      return
    }

    clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(async () => {
      setLoading(true)
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`)
        const data = await res.json()
        setResults(data.slice(0, 5)) // only show 5 in dropdown
        setOpen(true)
      } finally {
        setLoading(false)
      }
    }, 350) // debounce so we don't spam the API
  }, [query])

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!query.trim()) return
    setOpen(false)
    router.push(`/products?q=${encodeURIComponent(query.trim())}`)
  }

  return (
    <div className="relative w-full max-w-lg">
      <form onSubmit={handleSubmit} className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-zinc-500" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search GPUs — try 'best for 4K gaming under $800'..."
          className="w-full rounded-lg border border-zinc-700 bg-zinc-900 pl-9 pr-10 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-violet-500"
        />
        {query && (
          <button
            type="button"
            onClick={() => { setQuery(""); setResults([]); setOpen(false) }}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300"
          >
            {loading ? <Loader2 className="size-4 animate-spin" /> : <X className="size-4" />}
          </button>
        )}
      </form>

      {open && results.length > 0 && (
        <div className="absolute top-full mt-1 w-full rounded-xl border border-zinc-700 bg-zinc-900 shadow-xl z-50 overflow-hidden">
          {results.map(({ product, score }) => (
            <Link
              key={product.id}
              href={`/products/${product.id}`}
              onClick={() => setOpen(false)}
              className="flex items-center justify-between px-4 py-3 hover:bg-zinc-800 transition-colors"
            >
              <div>
                <p className="text-sm font-medium text-zinc-100">{product.name}</p>
                <p className="text-xs text-zinc-500">{product.brand} · {product.vram}GB VRAM</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-semibold text-zinc-100">{formatPrice(product.price)}</p>
                <p className="text-xs text-zinc-600">{(score * 100).toFixed(0)}% match</p>
              </div>
            </Link>
          ))}
          <button
            onClick={handleSubmit as any}
            className="w-full px-4 py-2.5 text-sm text-violet-400 hover:bg-zinc-800 transition-colors border-t border-zinc-800 text-left"
          >
            See all results for "{query}"
          </button>
        </div>
      )}
    </div>
  )
}
