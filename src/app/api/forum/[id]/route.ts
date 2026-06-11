import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"
import { forumPosts, forumReplies, users } from "@/lib/db/schema"
import { auth } from "@/lib/auth"
import { eq, asc } from "drizzle-orm"

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const id = parseInt(params.id)
    if (isNaN(id)) return NextResponse.json({ error: "Invalid ID" }, { status: 400 })

    const post = await db.query.forumPosts.findFirst({
      where: eq(forumPosts.id, id),
    })
    if (!post) return NextResponse.json({ error: "Post not found" }, { status: 404 })

    const replies = await db
      .select({
        id: forumReplies.id,
        postId: forumReplies.postId,
        content: forumReplies.content,
        authorId: forumReplies.authorId,
        isAdminReply: forumReplies.isAdminReply,
        createdAt: forumReplies.createdAt,
        authorName: users.name,
        authorImage: users.image,
        authorRole: users.role,
      })
      .from(forumReplies)
      .leftJoin(users, eq(forumReplies.authorId, users.id))
      .where(eq(forumReplies.postId, id))
      .orderBy(asc(forumReplies.createdAt))

    return NextResponse.json({ post, replies })
  } catch (err) {
    console.error("[GET /api/forum/[id]]", err)
    return NextResponse.json({ error: "Failed to fetch post" }, { status: 500 })
  }
}

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await auth()
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const postId = parseInt(params.id)
    if (isNaN(postId)) return NextResponse.json({ error: "Invalid post ID" }, { status: 400 })

    const { content } = await req.json()
    if (!content?.trim()) return NextResponse.json({ error: "Content is required" }, { status: 400 })

    const isAdmin = (session.user as any).role === "admin"

    const [reply] = await db
      .insert(forumReplies)
      .values({
        postId,
        authorId: session.user.id!,
        content: content.trim(),
        isAdminReply: isAdmin,
      })
      .returning()

    // update post's updatedAt so it bubbles up
    await db
      .update(forumPosts)
      .set({ updatedAt: new Date() })
      .where(eq(forumPosts.id, postId))

    return NextResponse.json(reply, { status: 201 })
  } catch (err) {
    console.error("[POST /api/forum/[id]]", err)
    return NextResponse.json({ error: "Failed to post reply" }, { status: 500 })
  }
}
