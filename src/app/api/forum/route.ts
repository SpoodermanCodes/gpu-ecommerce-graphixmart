import { NextRequest, NextResponse } from "next/server"

// in-memory forum store for demo mode
export const mockPosts: any[] = [
  {
    id: 1,
    title: "RTX 4070 Super vs RX 7800 XT — which one should I get?",
    content: "I'm torn between these two. Both are around the same price and I game at 1440p. Anyone have experience with both?",
    authorId: "demo-user",
    authorName: "demo_user",
    authorRole: "user",
    authorImage: null,
    status: "open",
    productId: null,
    replyCount: 2,
    createdAt: new Date("2024-03-10"),
    updatedAt: new Date("2024-03-11"),
  },
  {
    id: 2,
    title: "Is the Intel Arc A770 actually good now?",
    content: "I keep hearing the drivers have gotten much better. Is it a viable budget option for 1080p gaming and some Stable Diffusion work?",
    authorId: "demo-user",
    authorName: "demo_user",
    authorRole: "user",
    authorImage: null,
    status: "resolved",
    productId: 12,
    replyCount: 1,
    createdAt: new Date("2024-03-08"),
    updatedAt: new Date("2024-03-09"),
  },
]

export async function GET() {
  return NextResponse.json(mockPosts)
}

export async function POST(req: NextRequest) {
  try {
    const { title, content, productId } = await req.json()
    if (!title?.trim() || !content?.trim()) {
      return NextResponse.json({ error: "Title and content are required" }, { status: 400 })
    }

    const post = {
      id: mockPosts.length + 1,
      title: title.trim(),
      content: content.trim(),
      authorId: "demo-user",
      authorName: "Guest",
      authorRole: "user",
      authorImage: null,
      status: "open",
      productId: productId ?? null,
      replyCount: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    mockPosts.unshift(post)
    return NextResponse.json(post, { status: 201 })
  } catch (err) {
    return NextResponse.json({ error: "Failed to create post" }, { status: 500 })
  }
}
