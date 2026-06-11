import Link from "next/link"
import Image from "next/image"
import { TrendingDown, TrendingUp, Minus } from "lucide-react"
import { Badge } from "@/components/ui/Badge"
import { formatPrice, getPriceChange } from "@/lib/utils"
import type { Product, PricePoint } from "@/types"

interface ProductCardProps {
  product: Product
  priceHistory?: PricePoint[]
}

export function ProductCard({ product, priceHistory = [] }: ProductCardProps) {
  const { direction, percentChange } = getPriceChange(priceHistory)

  const brandVariant =
    product.brand === "NVIDIA" ? "nvidia" : product.brand === "AMD" ? "amd" : "intel"

  return (
    <Link
      href={`/products/${product.id}`}
      className="group flex flex-col rounded-xl border border-zinc-800 bg-zinc-900 overflow-hidden hover:border-violet-500/50 transition-colors"
    >
      <div className="relative aspect-video bg-zinc-800 overflow-hidden">
        {product.imageUrl ? (
          <Image
            src={product.imageUrl}
            alt={product.name}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-300"
            sizes="(max-width: 768px) 100vw, 33vw"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-zinc-600 text-sm">
            No image
          </div>
        )}
        {!product.inStock && (
          <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
            <span className="text-zinc-400 font-medium text-sm">Out of Stock</span>
          </div>
        )}
      </div>

      <div className="flex flex-col gap-3 p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <Badge variant={brandVariant as any}>{product.brand}</Badge>
            <h3 className="mt-1.5 font-semibold text-zinc-100 leading-tight line-clamp-2">
              {product.name}
            </h3>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 text-xs text-zinc-400">
          <span>{product.vram}GB VRAM</span>
          {product.architecture && <span>· {product.architecture}</span>}
          {product.tdp && <span>· {product.tdp}W</span>}
        </div>

        <div className="flex items-center justify-between mt-auto pt-2 border-t border-zinc-800">
          <span className="text-lg font-bold text-zinc-100">{formatPrice(product.price)}</span>
          {priceHistory.length >= 2 && (
            <span
              className={`flex items-center gap-1 text-xs font-medium ${
                direction === "down"
                  ? "text-emerald-400"
                  : direction === "up"
                  ? "text-red-400"
                  : "text-zinc-500"
              }`}
            >
              {direction === "down" ? (
                <TrendingDown className="size-3.5" />
              ) : direction === "up" ? (
                <TrendingUp className="size-3.5" />
              ) : (
                <Minus className="size-3.5" />
              )}
              {Math.abs(percentChange).toFixed(1)}%
            </span>
          )}
        </div>
      </div>
    </Link>
  )
}
