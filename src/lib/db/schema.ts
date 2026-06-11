import { pgTable, text, integer, real, boolean, timestamp, vector, serial, pgEnum } from "drizzle-orm/pg-core"

// enums
export const userRoleEnum = pgEnum("user_role", ["user", "admin"])
export const forumStatusEnum = pgEnum("forum_status", ["open", "closed", "resolved"])

export const users = pgTable("users", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  password: text("password"), // null if oauth
  role: userRoleEnum("role").default("user").notNull(),
  image: text("image"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
})

export const products = pgTable("products", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  brand: text("brand").notNull(), // NVIDIA, AMD, Intel
  model: text("model").notNull(),
  description: text("description").notNull(),
  price: real("price").notNull(),
  imageUrl: text("image_url"),
  // specs
  vram: integer("vram").notNull(), // in GB
  tdp: integer("tdp"), // watts
  architecture: text("architecture"), // Ada Lovelace, RDNA 3, etc
  memoryType: text("memory_type"), // GDDR6X, GDDR6, etc
  boostClock: real("boost_clock"), // GHz
  cudaCores: integer("cuda_cores"),
  streamProcessors: integer("stream_processors"), // AMD equivalent
  // driver redirect
  driverUrl: text("driver_url"),
  // metadata
  inStock: boolean("in_stock").default(true).notNull(),
  featured: boolean("featured").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
  // vector embedding for semantic search (1536 = OpenAI text-embedding-3-small)
  embedding: vector("embedding", { dimensions: 1536 }),
})

export const priceHistory = pgTable("price_history", {
  id: serial("id").primaryKey(),
  productId: integer("product_id").references(() => products.id, { onDelete: "cascade" }).notNull(),
  price: real("price").notNull(),
  recordedAt: timestamp("recorded_at").defaultNow().notNull(),
})

export const forumPosts = pgTable("forum_posts", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  content: text("content").notNull(),
  authorId: text("author_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  status: forumStatusEnum("status").default("open").notNull(),
  productId: integer("product_id").references(() => products.id, { onDelete: "set null" }), // optional link to a gpu
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
})

export const forumReplies = pgTable("forum_replies", {
  id: serial("id").primaryKey(),
  postId: integer("post_id").references(() => forumPosts.id, { onDelete: "cascade" }).notNull(),
  authorId: text("author_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  content: text("content").notNull(),
  isAdminReply: boolean("is_admin_reply").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
})

// NextAuth required tables
export const accounts = pgTable("accounts", {
  id: text("id").primaryKey(),
  userId: text("user_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  type: text("type").notNull(),
  provider: text("provider").notNull(),
  providerAccountId: text("provider_account_id").notNull(),
  refreshToken: text("refresh_token"),
  accessToken: text("access_token"),
  expiresAt: integer("expires_at"),
  tokenType: text("token_type"),
  scope: text("scope"),
  idToken: text("id_token"),
  sessionState: text("session_state"),
})

export const sessions = pgTable("sessions", {
  id: text("id").primaryKey(),
  sessionToken: text("session_token").notNull().unique(),
  userId: text("user_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  expires: timestamp("expires").notNull(),
})
