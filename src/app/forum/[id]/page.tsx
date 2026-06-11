import { notFound } from "next/navigation"
import { db } from "@/lib/db"
import { forumPosts, forumReplies, users } from "@/lib/db/schema"
import { auth } from "@/lib/auth"
import { eq, asc } from "drizzle-orm"
import { Badge } from "@/components/ui/Badge"
import { formatDate } from "@/lib/utils"
import { ReplyForm } from "./ReplyForm"
import { CheckCircle, Shield } from "lucide-react"

export default async function ForumPostPage({ params }: { params: { id: string } }) {
  const id = parseInt(params.id)
  if (isNaN(id)) notFound()

  const session = await auth()

  const post = await db.query.forumPosts.findFirst({ where: eq(forumPosts.id, id) })
  if (!post) notFound()

  const author = await db.query.users.findFirst({ where: eq(users.id, post.authorId) })

  const replies = await db
    .select({
      id: forumReplies.id,
      content: forumReplies.content,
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

  const statusVariant = { open: "default" as const, resolved: "success" as const, closed: "danger" as const }

  return (
    <div className="mx-auto max-w-3xl flex flex-col gap-6">
      {/* post */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6 flex flex-col gap-4">
        <div className="flex items-start justify-between gap-4">
          <h1 className="text-2xl font-bold text-zinc-100">{post.title}</h1>
          <Badge variant={statusVariant[post.status]}>{post.status}</Badge>
        </div>
        <p className="text-zinc-300 leading-relaxed whitespace-pre-wrap">{post.content}</p>
        <div className="flex items-center gap-2 text-xs text-zinc-500 pt-2 border-t border-zinc-800">
          <span>{author?.name ?? "Unknown"}</span>
          {author?.role === "admin" && <Badge variant="default">Admin</Badge>}
          <span>·</span>
          <span>{formatDate(post.createdAt)}</span>
        </div>
      </div>

      {/* replies */}
      {replies.length > 0 && (
        <div className="flex flex-col gap-3">
          <h2 className="text-sm font-medium text-zinc-500 uppercase tracking-wider">
            {replies.length} {replies.length === 1 ? "Reply" : "Replies"}
          </h2>
          {replies.map((reply) => (
            <div
              key={reply.id}
              className={`rounded-xl border p-4 flex flex-col gap-3 ${
                reply.isAdminReply
                  ? "border-violet-500/30 bg-violet-500/5"
                  : "border-zinc-800 bg-zinc-900"
              }`}
            >
              {reply.isAdminReply && (
                <div className="flex items-center gap-1.5 text-xs font-medium text-violet-400">
                  <Shield className="size-3.5" /> Official Admin Response
                </div>
              )}
              <p className="text-zinc-300 leading-relaxed whitespace-pre-wrap">{reply.content}</p>
              <div className="flex items-center gap-2 text-xs text-zinc-500">
                <span>{reply.authorName}</span>
                {reply.authorRole === "admin" && <Badge variant="default">Admin</Badge>}
                <span>·</span>
                <span>{formatDate(reply.createdAt)}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* reply form */}
      {session?.user ? (
        post.status !== "closed" ? (
          <ReplyForm postId={id} />
        ) : (
          <p className="text-sm text-zinc-500 text-center py-4">This thread is closed.</p>
        )
      ) : (
        <p className="text-sm text-zinc-500 text-center py-4">
          <a href="/login" className="text-violet-400 hover:underline">Sign in</a> to reply
        </p>
      )}
    </div>
  )
}
