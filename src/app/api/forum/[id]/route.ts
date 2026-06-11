import { NextRequest, NextResponse } from "next/server"
import { mockPosts } from "../route"

const mockReplies: Record<number, any[]> = {
  1: [
    {
      id: 1,
      postId: 1,
      content: "I have the 4070 Super and it's excellent at 1440p. Highly recommend it — DLSS 3 is a big deal for supported games.",
      authorId: "user-2",
      authorName: "gpu_nerd_99",
      authorRole: "user",
      authorImage: null,
      isAdminReply: false,
      createdAt: new Date("2024-03-10T12:00:00"),
    },
    {
      id: 2,
      postId: 1,
      content: "Both are great options. The 7800 XT has more VRAM which helps future-proof it. If you don't care about DLSS, go AMD.",
      authorId: "admin",
      authorName: "Admin",
      authorRole: "admin",
      authorImage: null,
      isAdminReply: true,
      createdAt: new Date("2024-03-11T09:00:00"),
    },
  ],
  2: [
    {
      id: 3,
      postId: 2,
      content: "Yes, Arc A770 is genuinely good now. Driver stability is much improved. The 16GB VRAM at that price is unbeatable for Stable Diffusion.",
      authorId: "admin",
      authorName: "Admin",
      authorRole: "admin",
      authorImage: null,
      isAdminReply: true,
      createdAt: new Date("2024-03-09T14:00:00"),
    },
  ],
}

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id: rawId } = await params
    const id = parseInt(rawId)
    if (isNaN(id)) return NextResponse.json({ error: "Invalid ID" }, { status: 400 })

    const post = mockPosts.find((p) => p.id === id)
    if (!post) return NextResponse.json({ error: "Post not found" }, { status: 404 })

    const replies = mockReplies[id] ?? []
    return NextResponse.json({ post, replies })
  } catch (err) {
    return NextResponse.json({ error: "Failed to fetch post" }, { status: 500 })
  }
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id: rawPostId } = await params
    const postId = parseInt(rawPostId)
    if (isNaN(postId)) return NextResponse.json({ error: "Invalid post ID" }, { status: 400 })

    const { content } = await req.json()
    if (!content?.trim()) return NextResponse.json({ error: "Content is required" }, { status: 400 })

    const reply = {
      id: Date.now(),
      postId,
      content: content.trim(),
      authorId: "demo-user",
      authorName: "Guest",
      authorRole: "user",
      authorImage: null,
      isAdminReply: false,
      createdAt: new Date(),
    }

    if (!mockReplies[postId]) mockReplies[postId] = []
    mockReplies[postId].push(reply)

    const post = mockPosts.find((p) => p.id === postId)
    if (post) {
      post.replyCount += 1
      post.updatedAt = new Date()
    }

    return NextResponse.json(reply, { status: 201 })
  } catch (err) {
    return NextResponse.json({ error: "Failed to post reply" }, { status: 500 })
  }
}
