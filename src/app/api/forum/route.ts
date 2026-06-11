import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"
import { forumPosts, forumReplies, users } from "@/lib/db/schema"
import { auth } from "@/lib/auth"
import { desc, eq, sql } from "drizzle-orm"

export async function GET() {
  try {
    const posts = await db
      .select({
        id: forumPosts.id,
        title: forumPosts.title,
        content: forumPosts.content,
        authorId: forumPosts.authorId,
        status: forumPosts.status,
        productId: forumPosts.productId,
        createdAt: forumPosts.createdAt,
        updatedAt: forumPosts.updatedAt,
        authorName: users.name,
        authorImage: users.image,
        authorRole: users.role,
        replyCount: sql<number>`(
          SELECT COUNT(*) FROM forum_replies WHERE post_id = ${forumPosts.id}
        )`,
      })
      .from(forumPosts)
      .leftJoin(users, eq(forumPosts.authorId, users.id))
      .orderBy(desc(forumPosts.createdAt))

    return NextResponse.json(posts)
  } catch (err) {
    console.error("[GET /api/forum]", err)
    return NextResponse.json({ error: "Failed to fetch posts" }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const { title, content, productId } = await req.json()
    if (!title?.trim() || !content?.trim()) {
      return NextResponse.json({ error: "Title and content are required" }, { status: 400 })
    }

    const [post] = await db
      .insert(forumPosts)
      .values({
        title: title.trim(),
        content: content.trim(),
        authorId: session.user.id!,
        productId: productId ?? null,
      })
      .returning()

    return NextResponse.json(post, { status: 201 })
  } catch (err) {
    console.error("[POST /api/forum]", err)
    return NextResponse.json({ error: "Failed to create post" }, { status: 500 })
  }
}
