import Link from "next/link"
import { db } from "@/lib/db"
import { forumPosts, forumReplies, users } from "@/lib/db/schema"
import { auth } from "@/lib/auth"
import { eq, desc, sql } from "drizzle-orm"
import { Badge } from "@/components/ui/Badge"
import { formatDate } from "@/lib/utils"
import { MessageSquare, Plus, CheckCircle, Circle } from "lucide-react"

export default async function ForumPage() {
  const session = await auth()

  const posts = await db
    .select({
      id: forumPosts.id,
      title: forumPosts.title,
      content: forumPosts.content,
      status: forumPosts.status,
      createdAt: forumPosts.createdAt,
      authorName: users.name,
      authorRole: users.role,
      replyCount: sql<number>`(SELECT COUNT(*) FROM forum_replies WHERE post_id = ${forumPosts.id})`,
    })
    .from(forumPosts)
    .leftJoin(users, eq(forumPosts.authorId, users.id))
    .orderBy(desc(forumPosts.updatedAt))

  const statusIcon = {
    open: <Circle className="size-3.5 text-zinc-500" />,
    resolved: <CheckCircle className="size-3.5 text-emerald-400" />,
    closed: <Circle className="size-3.5 text-red-400" />,
  }

  const statusVariant = {
    open: "default" as const,
    resolved: "success" as const,
    closed: "danger" as const,
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-zinc-100">Support Forum</h1>
          <p className="mt-1 text-zinc-400">Ask questions, get help from the community and admins</p>
        </div>
        {session?.user ? (
          <Link
            href="/forum/new"
            className="flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-violet-700 transition-colors"
          >
            <Plus className="size-4" /> New Post
          </Link>
        ) : (
          <Link href="/login" className="text-sm text-violet-400 hover:text-violet-300">
            Sign in to post
          </Link>
        )}
      </div>

      {posts.length === 0 ? (
        <div className="flex flex-col items-center gap-2 py-20 text-zinc-500">
          <MessageSquare className="size-8" />
          <p>No posts yet. Be the first to ask something!</p>
        </div>
      ) : (
        <div className="flex flex-col divide-y divide-zinc-800 rounded-xl border border-zinc-800 overflow-hidden">
          {posts.map((post) => (
            <Link
              key={post.id}
              href={`/forum/${post.id}`}
              className="flex items-start gap-4 bg-zinc-900 px-5 py-4 hover:bg-zinc-800 transition-colors"
            >
              <div className="mt-1">{statusIcon[post.status]}</div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-semibold text-zinc-100 truncate">{post.title}</h3>
                  <Badge variant={statusVariant[post.status]}>{post.status}</Badge>
                  {post.authorRole === "admin" && (
                    <Badge variant="default">Admin</Badge>
                  )}
                </div>
                <p className="mt-1 text-sm text-zinc-500 line-clamp-1">{post.content}</p>
                <div className="mt-2 flex items-center gap-3 text-xs text-zinc-600">
                  <span>{post.authorName}</span>
                  <span>·</span>
                  <span>{formatDate(post.createdAt)}</span>
                  <span>·</span>
                  <span className="flex items-center gap-1">
                    <MessageSquare className="size-3" /> {Number(post.replyCount)} {Number(post.replyCount) === 1 ? "reply" : "replies"}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
