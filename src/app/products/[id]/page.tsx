import { notFound } from "next/navigation"
import Image from "next/image"
import Link from "next/link"
import { db } from "@/lib/db"
import { products, priceHistory } from "@/lib/db/schema"
import { getSimilarProducts } from "@/lib/search/vector"
import { PriceChart } from "@/components/products/PriceChart"
import { ProductCard } from "@/components/products/ProductCard"
import { Badge } from "@/components/ui/Badge"
import { formatPrice } from "@/lib/utils"
import { eq, asc } from "drizzle-orm"
import { Download, ExternalLink, Cpu, Zap, HardDrive, Thermometer } from "lucide-react"

export default async function ProductPage({ params }: { params: { id: string } }) {
  const id = parseInt(params.id)
  if (isNaN(id)) notFound()

  const product = await db.query.products.findFirst({ where: eq(products.id, id) })
  if (!product) notFound()

  const [history, similar] = await Promise.all([
    db
      .select({ price: priceHistory.price, recordedAt: priceHistory.recordedAt })
      .from(priceHistory)
      .where(eq(priceHistory.productId, id))
      .orderBy(asc(priceHistory.recordedAt)),
    getSimilarProducts(id, 4),
  ])

  const brandVariant = product.brand === "NVIDIA" ? "nvidia" : product.brand === "AMD" ? "amd" : "intel"

  const specs = [
    { icon: <HardDrive className="size-4" />, label: "VRAM", value: `${product.vram}GB ${product.memoryType ?? ""}` },
    { icon: <Cpu className="size-4" />, label: "Architecture", value: product.architecture ?? "N/A" },
    { icon: <Zap className="size-4" />, label: "Boost Clock", value: product.boostClock ? `${product.boostClock} GHz` : "N/A" },
    { icon: <Thermometer className="size-4" />, label: "TDP", value: product.tdp ? `${product.tdp}W` : "N/A" },
    {
      icon: <Cpu className="size-4" />,
      label: product.brand === "NVIDIA" ? "CUDA Cores" : "Stream Processors",
      value: String(product.cudaCores ?? product.streamProcessors ?? "N/A"),
    },
  ]

  return (
    <div className="flex flex-col gap-12">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        {/* image */}
        <div className="relative aspect-video rounded-2xl overflow-hidden bg-zinc-800">
          {product.imageUrl ? (
            <Image src={product.imageUrl} alt={product.name} fill className="object-cover" sizes="(max-width: 1024px) 100vw, 50vw" />
          ) : (
            <div className="flex h-full items-center justify-center text-zinc-600">No image</div>
          )}
        </div>

        {/* details */}
        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <Badge variant={brandVariant as any}>{product.brand}</Badge>
            <h1 className="text-3xl font-bold text-zinc-100">{product.name}</h1>
            <p className="text-zinc-400">{product.description}</p>
          </div>

          <div className="flex items-center gap-4">
            <span className="text-3xl font-bold text-zinc-100">{formatPrice(product.price)}</span>
            <Badge variant={product.inStock ? "success" : "danger"}>
              {product.inStock ? "In Stock" : "Out of Stock"}
            </Badge>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {specs.map((s) => (
              <div key={s.label} className="flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2.5">
                <span className="text-zinc-500">{s.icon}</span>
                <div>
                  <p className="text-xs text-zinc-500">{s.label}</p>
                  <p className="text-sm font-medium text-zinc-100">{s.value}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="flex gap-3">
            {product.inStock && (
              <button className="flex-1 rounded-xl bg-violet-600 py-3 font-semibold text-white hover:bg-violet-700 transition-colors">
                Add to Cart
              </button>
            )}
            {product.driverUrl && (
              <Link
                href={product.driverUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 rounded-xl border border-zinc-700 px-4 py-3 text-sm text-zinc-300 hover:border-zinc-500 transition-colors"
              >
                <Download className="size-4" /> Drivers
                <ExternalLink className="size-3 text-zinc-500" />
              </Link>
            )}
            <Link
              href={`/compare?ids=${product.id}`}
              className="flex items-center gap-2 rounded-xl border border-zinc-700 px-4 py-3 text-sm text-zinc-300 hover:border-zinc-500 transition-colors"
            >
              Compare
            </Link>
          </div>
        </div>
      </div>

      {/* price history chart */}
      <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6 flex flex-col gap-4">
        <h2 className="font-semibold text-zinc-100">Price History</h2>
        <PriceChart productId={product.id} currentPrice={product.price} />
      </section>

      {/* similar products */}
      {similar.length > 0 && (
        <section className="flex flex-col gap-4">
          <h2 className="text-xl font-bold text-zinc-100">Similar GPUs</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {similar.map(({ product: p }) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
