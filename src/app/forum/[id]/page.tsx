import { notFound } from "next/navigation"
import { Badge } from "@/components/ui/Badge"
import { formatDate } from "@/lib/utils"
import { ReplyForm } from "./ReplyForm"
import { Shield } from "lucide-react"

export default async function ForumPostPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: rawId } = await params
  const id = parseInt(rawId)
  if (isNaN(id)) notFound()

  const res = await fetch(`${process.env.NEXTAUTH_URL ?? "http://localhost:3000"}/api/forum/${id}`, {
    cache: "no-store",
  })

  if (!res.ok) notFound()

  const { post, replies } = await res.json()

  const statusVariant: Record<string, any> = {
    open: "default",
    resolved: "success",
    closed: "danger",
  }

  return (
    <div className="mx-auto max-w-3xl flex flex-col gap-6">
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6 flex flex-col gap-4">
        <div className="flex items-start justify-between gap-4">
          <h1 className="text-2xl font-bold text-zinc-100">{post.title}</h1>
          <Badge variant={statusVariant[post.status]}>{post.status}</Badge>
        </div>
        <p className="text-zinc-300 leading-relaxed whitespace-pre-wrap">{post.content}</p>
        <div className="flex items-center gap-2 text-xs text-zinc-500 pt-2 border-t border-zinc-800">
          <span>{post.authorName ?? "Unknown"}</span>
          {post.authorRole === "admin" && <Badge variant="default">Admin</Badge>}
          <span>·</span>
          <span>{formatDate(post.createdAt)}</span>
        </div>
      </div>

      {replies.length > 0 && (
        <div className="flex flex-col gap-3">
          <h2 className="text-sm font-medium text-zinc-500 uppercase tracking-wider">
            {replies.length} {replies.length === 1 ? "Reply" : "Replies"}
          </h2>
          {replies.map((reply: any) => (
            <div
              key={reply.id}
              className={`rounded-xl border p-4 flex flex-col gap-3 ${
                reply.isAdminReply ? "border-violet-500/30 bg-violet-500/5" : "border-zinc-800 bg-zinc-900"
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

      {post.status !== "closed" ? (
        <ReplyForm postId={id} />
      ) : (
        <p className="text-sm text-zinc-500 text-center py-4">This thread is closed.</p>
      )}
    </div>
  )
}
