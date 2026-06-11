export type Brand = "NVIDIA" | "AMD" | "Intel"

export type Product = {
  id: number
  name: string
  brand: string
  model: string
  description: string
  price: number
  imageUrl: string | null
  vram: number
  tdp: number | null
  architecture: string | null
  memoryType: string | null
  boostClock: number | null
  cudaCores: number | null
  streamProcessors: number | null
  driverUrl: string | null
  inStock: boolean
  featured: boolean
  createdAt: Date
  updatedAt: Date
}

export type PricePoint = {
  price: number
  recordedAt: Date
}

export type ProductWithPriceHistory = Product & {
  priceHistory: PricePoint[]
}

export type ProductFilters = {
  brand?: string[]
  minPrice?: number
  maxPrice?: number
  minVram?: number
  inStock?: boolean
  architecture?: string[]
}

export type SearchResult = {
  product: Product
  score: number // similarity score from vector search
}

export type User = {
  id: string
  name: string
  email: string
  role: "user" | "admin"
  image: string | null
  createdAt: Date
}

export type ForumPost = {
  id: number
  title: string
  content: string
  authorId: string
  author: Pick<User, "name" | "image" | "role">
  status: "open" | "closed" | "resolved"
  productId: number | null
  replyCount: number
  createdAt: Date
  updatedAt: Date
}

export type ForumReply = {
  id: number
  postId: number
  authorId: string
  author: Pick<User, "name" | "image" | "role">
  content: string
  isAdminReply: boolean
  createdAt: Date
}

export type RAGResponse = {
  answer: string
  sources: Pick<Product, "id" | "name" | "price">[]
}
