import { db } from "@/lib/db"
import { products } from "@/lib/db/schema"
import { isNotNull, eq } from "drizzle-orm"
import { Badge } from "@/components/ui/Badge"
import { ExternalLink, Download } from "lucide-react"

// static driver pages for each brand — we redirect here
const BRAND_DRIVER_PAGES = [
  {
    brand: "NVIDIA",
    variant: "nvidia" as const,
    description: "GeForce Game Ready & Studio drivers for all RTX and GTX cards",
    url: "https://www.nvidia.com/en-us/geforce/drivers/",
    icon: "🟢",
  },
  {
    brand: "AMD",
    variant: "amd" as const,
    description: "AMD Software: Adrenalin Edition for RX 7000 / 6000 series and older",
    url: "https://www.amd.com/en/support",
    icon: "🔴",
  },
  {
    brand: "Intel",
    variant: "intel" as const,
    description: "Intel Arc & Iris Xe graphics drivers",
    url: "https://www.intel.com/content/www/us/en/download-center/home.html",
    icon: "🔵",
  },
]

export default async function DriversPage() {
  // fetch products that have a specific driver URL set
  const productsWithDrivers = await db
    .select({ id: products.id, name: products.name, brand: products.brand, model: products.model, driverUrl: products.driverUrl })
    .from(products)
    .where(isNotNull(products.driverUrl))

  return (
    <div className="flex flex-col gap-10">
      <div>
        <h1 className="text-3xl font-bold text-zinc-100">Driver Downloads</h1>
        <p className="mt-1 text-zinc-400">
          All drivers are hosted by the manufacturers. We link directly to official sources — nothing is hosted here.
        </p>
      </div>

      {/* brand driver pages */}
      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold text-zinc-100">Download by Brand</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {BRAND_DRIVER_PAGES.map((b) => (
            <a
              key={b.brand}
              href={b.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-col gap-3 rounded-xl border border-zinc-800 bg-zinc-900 p-5 hover:border-violet-500/50 transition-colors"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-xl">{b.icon}</span>
                  <Badge variant={b.variant}>{b.brand}</Badge>
                </div>
                <ExternalLink className="size-4 text-zinc-600 group-hover:text-zinc-400 transition-colors" />
              </div>
              <p className="text-sm text-zinc-400">{b.description}</p>
              <span className="flex items-center gap-1.5 text-sm font-medium text-violet-400 group-hover:text-violet-300">
                <Download className="size-4" /> Get Drivers
              </span>
            </a>
          ))}
        </div>
      </section>

      {/* per-product driver links */}
      {productsWithDrivers.length > 0 && (
        <section className="flex flex-col gap-4">
          <h2 className="text-lg font-semibold text-zinc-100">Direct Driver Links by GPU</h2>
          <div className="rounded-xl border border-zinc-800 overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-zinc-800 bg-zinc-900">
                  <th className="px-4 py-3 text-left text-xs font-medium text-zinc-500 uppercase">GPU</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-zinc-500 uppercase">Brand</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-zinc-500 uppercase">Driver Page</th>
                </tr>
              </thead>
              <tbody>
                {productsWithDrivers.map((p, i) => (
                  <tr key={p.id} className={i % 2 === 0 ? "bg-zinc-900" : "bg-zinc-800/40"}>
                    <td className="px-4 py-3 font-medium text-zinc-100">{p.name}</td>
                    <td className="px-4 py-3">
                      <Badge variant={p.brand === "NVIDIA" ? "nvidia" : p.brand === "AMD" ? "amd" : "intel"}>
                        {p.brand}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <a
                        href={p.driverUrl!}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1.5 text-violet-400 hover:text-violet-300"
                      >
                        <Download className="size-3.5" /> Download
                        <ExternalLink className="size-3 text-zinc-600" />
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  )
}
