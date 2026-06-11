import Link from "next/link"
import { db } from "@/lib/db"
import { products, priceHistory } from "@/lib/db/schema"
import { eq, desc, and } from "drizzle-orm"
import { ProductCard } from "@/components/products/ProductCard"
import { ArrowRight, Zap, Search, TrendingDown } from "lucide-react"

export default async function HomePage() {
  const featured = await db
    .select()
    .from(products)
    .where(and(eq(products.featured, true), eq(products.inStock, true)))
    .limit(6)
    .orderBy(desc(products.createdAt))

  // grab latest price history for featured products
  const histories = await Promise.all(
    featured.map((p) =>
      db
        .select({ price: priceHistory.price, recordedAt: priceHistory.recordedAt })
        .from(priceHistory)
        .where(eq(priceHistory.productId, p.id))
        .orderBy(priceHistory.recordedAt)
        .then((rows) => ({ id: p.id, rows }))
    )
  )

  const historyMap = Object.fromEntries(histories.map((h) => [h.id, h.rows]))

  return (
    <div className="flex flex-col gap-16">
      {/* hero */}
      <section className="flex flex-col items-center gap-6 py-16 text-center">
        <div className="rounded-full border border-violet-500/30 bg-violet-500/10 px-4 py-1.5 text-sm text-violet-300">
          AI-powered GPU search
        </div>
        <h1 className="max-w-3xl text-5xl font-bold tracking-tight text-zinc-100">
          Find the perfect GPU — no guesswork
        </h1>
        <p className="max-w-xl text-lg text-zinc-400">
          Semantic search, real-time price tracking, side-by-side comparisons and an AI assistant that actually knows specs.
        </p>
        <div className="flex items-center gap-3">
          <Link
            href="/products"
            className="flex items-center gap-2 rounded-xl bg-violet-600 px-6 py-3 font-semibold text-white hover:bg-violet-700 transition-colors"
          >
            Browse GPUs <ArrowRight className="size-4" />
          </Link>
          <Link
            href="/compare"
            className="rounded-xl border border-zinc-700 px-6 py-3 font-semibold text-zinc-300 hover:border-zinc-500 transition-colors"
          >
            Compare Prices
          </Link>
        </div>
      </section>

      {/* features strip */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          {
            icon: <Search className="size-5 text-violet-400" />,
            title: "Semantic Search",
            desc: "Ask in plain English — 'best GPU for 1080p gaming under $400' actually works",
          },
          {
            icon: <TrendingDown className="size-5 text-emerald-400" />,
            title: "Price History",
            desc: "Track how prices change over time. Know when to buy.",
          },
          {
            icon: <Zap className="size-5 text-yellow-400" />,
            title: "AI Recommendations",
            desc: "Our RAG assistant reads your requirements and picks the right card",
          },
        ].map((f) => (
          <div key={f.title} className="rounded-xl border border-zinc-800 bg-zinc-900 p-5 flex flex-col gap-2">
            {f.icon}
            <h3 className="font-semibold text-zinc-100">{f.title}</h3>
            <p className="text-sm text-zinc-400">{f.desc}</p>
          </div>
        ))}
      </section>

      {/* featured products */}
      {featured.length > 0 && (
        <section className="flex flex-col gap-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-zinc-100">Featured GPUs</h2>
            <Link href="/products" className="flex items-center gap-1 text-sm text-violet-400 hover:text-violet-300">
              View all <ArrowRight className="size-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((p) => (
              <ProductCard key={p.id} product={p} priceHistory={historyMap[p.id] ?? []} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
