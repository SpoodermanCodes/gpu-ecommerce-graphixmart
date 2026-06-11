import { db } from "../src/lib/db"
import { products, priceHistory, users } from "../src/lib/db/schema"
import { getEmbedding, buildProductEmbeddingText } from "../src/lib/openai"
import bcrypt from "bcryptjs"
import { randomUUID } from "crypto"

const GPU_CATALOG = [
  {
    name: "NVIDIA GeForce RTX 4090",
    brand: "NVIDIA",
    model: "RTX 4090",
    description: "The fastest consumer GPU ever made. Dominates 4K gaming, 8K with DLSS, and AI workloads. Overkill for most, but if you want the best this is it.",
    price: 1599,
    vram: 24,
    tdp: 450,
    architecture: "Ada Lovelace",
    memoryType: "GDDR6X",
    boostClock: 2.52,
    cudaCores: 16384,
    streamProcessors: null,
    driverUrl: "https://www.nvidia.com/en-us/geforce/drivers/",
    featured: true,
    inStock: true,
  },
  {
    name: "NVIDIA GeForce RTX 4080 Super",
    brand: "NVIDIA",
    model: "RTX 4080 Super",
    description: "A massive step up from the original 4080. Excellent for 4K gaming with high refresh rates. DLSS 3 with Frame Generation makes even demanding titles buttery smooth.",
    price: 999,
    vram: 16,
    tdp: 320,
    architecture: "Ada Lovelace",
    memoryType: "GDDR6X",
    boostClock: 2.55,
    cudaCores: 10240,
    streamProcessors: null,
    driverUrl: "https://www.nvidia.com/en-us/geforce/drivers/",
    featured: true,
    inStock: true,
  },
  {
    name: "NVIDIA GeForce RTX 4070 Ti Super",
    brand: "NVIDIA",
    model: "RTX 4070 Ti Super",
    description: "The sweet spot for enthusiast 1440p and capable 4K gaming. 16GB VRAM puts it ahead of the standard 4070 Ti for future-proofing.",
    price: 799,
    vram: 16,
    tdp: 285,
    architecture: "Ada Lovelace",
    memoryType: "GDDR6X",
    boostClock: 2.61,
    cudaCores: 8448,
    streamProcessors: null,
    driverUrl: "https://www.nvidia.com/en-us/geforce/drivers/",
    featured: true,
    inStock: true,
  },
  {
    name: "NVIDIA GeForce RTX 4070 Super",
    brand: "NVIDIA",
    model: "RTX 4070 Super",
    description: "The best value RTX 40 card. Crushes 1440p, handles 4K at medium-high settings. The card most people should actually buy.",
    price: 599,
    vram: 12,
    tdp: 220,
    architecture: "Ada Lovelace",
    memoryType: "GDDR6X",
    boostClock: 2.51,
    cudaCores: 7168,
    streamProcessors: null,
    driverUrl: "https://www.nvidia.com/en-us/geforce/drivers/",
    featured: true,
    inStock: true,
  },
  {
    name: "NVIDIA GeForce RTX 4060 Ti",
    brand: "NVIDIA",
    model: "RTX 4060 Ti",
    description: "Solid 1080p and 1440p performer. DLSS 3 makes lighter work of demanding games. A good pick if you're upgrading from a GTX 10 or RTX 20 series card.",
    price: 399,
    vram: 8,
    tdp: 160,
    architecture: "Ada Lovelace",
    memoryType: "GDDR6",
    boostClock: 2.54,
    cudaCores: 4352,
    streamProcessors: null,
    driverUrl: "https://www.nvidia.com/en-us/geforce/drivers/",
    featured: false,
    inStock: true,
  },
  {
    name: "NVIDIA GeForce RTX 4060",
    brand: "NVIDIA",
    model: "RTX 4060",
    description: "Entry-level Ada Lovelace. Great 1080p performance, very power efficient at 115W. If you game at 1080p and don't want to spend a lot, this is it.",
    price: 299,
    vram: 8,
    tdp: 115,
    architecture: "Ada Lovelace",
    memoryType: "GDDR6",
    boostClock: 2.46,
    cudaCores: 3072,
    streamProcessors: null,
    driverUrl: "https://www.nvidia.com/en-us/geforce/drivers/",
    featured: false,
    inStock: true,
  },
  {
    name: "AMD Radeon RX 7900 XTX",
    brand: "AMD",
    model: "RX 7900 XTX",
    description: "AMD's flagship RDNA 3 card. Competes directly with the RTX 4080. Exceptional 4K rasterization and 24GB VRAM is genuinely useful for creative work and future games.",
    price: 899,
    vram: 24,
    tdp: 355,
    architecture: "RDNA 3",
    memoryType: "GDDR6",
    boostClock: 2.5,
    cudaCores: null,
    streamProcessors: 12288,
    driverUrl: "https://www.amd.com/en/support",
    featured: true,
    inStock: true,
  },
  {
    name: "AMD Radeon RX 7900 XT",
    brand: "AMD",
    model: "RX 7900 XT",
    description: "Slightly below the XTX but meaningfully cheaper. Still a powerhouse for 4K gaming with 20GB VRAM. A strong choice if you find it on sale.",
    price: 749,
    vram: 20,
    tdp: 315,
    architecture: "RDNA 3",
    memoryType: "GDDR6",
    boostClock: 2.4,
    cudaCores: null,
    streamProcessors: 10752,
    driverUrl: "https://www.amd.com/en/support",
    featured: false,
    inStock: true,
  },
  {
    name: "AMD Radeon RX 7800 XT",
    brand: "AMD",
    model: "RX 7800 XT",
    description: "The go-to 1440p GPU from AMD. 16GB VRAM, excellent price-to-performance, and great for content creation alongside gaming.",
    price: 449,
    vram: 16,
    tdp: 263,
    architecture: "RDNA 3",
    memoryType: "GDDR6",
    boostClock: 2.43,
    cudaCores: null,
    streamProcessors: 3840,
    driverUrl: "https://www.amd.com/en/support",
    featured: true,
    inStock: true,
  },
  {
    name: "AMD Radeon RX 7700 XT",
    brand: "AMD",
    model: "RX 7700 XT",
    description: "Solid 1080p and light 1440p GPU. 12GB VRAM gives it breathing room. Runs cool and quiet with a good cooler.",
    price: 349,
    vram: 12,
    tdp: 245,
    architecture: "RDNA 3",
    memoryType: "GDDR6",
    boostClock: 2.54,
    cudaCores: null,
    streamProcessors: 3456,
    driverUrl: "https://www.amd.com/en/support",
    featured: false,
    inStock: true,
  },
  {
    name: "AMD Radeon RX 7600",
    brand: "AMD",
    model: "RX 7600",
    description: "Budget RDNA 3 entry. Handles 1080p well and comes in under $300. Not great for 1440p but a solid upgrade from anything below RX 5000 series.",
    price: 269,
    vram: 8,
    tdp: 165,
    architecture: "RDNA 3",
    memoryType: "GDDR6",
    boostClock: 2.625,
    cudaCores: null,
    streamProcessors: 2048,
    driverUrl: "https://www.amd.com/en/support",
    featured: false,
    inStock: false,
  },
  {
    name: "Intel Arc A770",
    brand: "Intel",
    model: "Arc A770",
    description: "Intel's best Arc GPU and a genuine budget option with 16GB VRAM at this price. Drivers have matured a lot. Great for Stable Diffusion and AV1 video encoding.",
    price: 329,
    vram: 16,
    tdp: 225,
    architecture: "Xe-HPG",
    memoryType: "GDDR6",
    boostClock: 2.1,
    cudaCores: null,
    streamProcessors: 4096,
    driverUrl: "https://www.intel.com/content/www/us/en/download-center/home.html",
    featured: false,
    inStock: true,
  },
]

async function seed() {
  console.log("🌱 Starting seed...")

  const adminPassword = await bcrypt.hash("admin123", 12)
  await db
    .insert(users)
    .values({
      id: randomUUID(),
      name: "Admin",
      email: "admin@duncan.dev",
      password: adminPassword,
      role: "admin",
    })
    .onConflictDoNothing()

  console.log("✓ Admin user created — email: admin@duncan.dev / password: admin123")

  for (const gpu of GPU_CATALOG) {
    console.log(`  Embedding: ${gpu.name}...`)

    const embeddingText = buildProductEmbeddingText({
      name: gpu.name,
      brand: gpu.brand,
      description: gpu.description,
      architecture: gpu.architecture,
      vram: gpu.vram,
      memoryType: gpu.memoryType,
    })

    const embedding = await getEmbedding(embeddingText)

    const [inserted] = await db
      .insert(products)
      .values({ ...gpu, embedding: embedding as any })
      .returning({ id: products.id })

    // seed 30 days of price history with realistic small fluctuations
    const historyEntries = Array.from({ length: 30 }, (_, i) => {
      const daysAgo = 30 - i
      const date = new Date()
      date.setDate(date.getDate() - daysAgo)
      const variance = gpu.price * (Math.random() * 0.1 - 0.05)
      return {
        productId: inserted.id,
        price: Math.round((gpu.price + variance) * 100) / 100,
        recordedAt: date,
      }
    })

    historyEntries.push({ productId: inserted.id, price: gpu.price, recordedAt: new Date() })
    await db.insert(priceHistory).values(historyEntries)

    console.log(`  ✓ ${gpu.name}`)
  }

  console.log(`\n✅ Done — seeded ${GPU_CATALOG.length} GPUs with embeddings and 30-day price history`)
}

seed().catch((err) => {
  console.error("Seed failed:", err)
  process.exit(1)
})
