"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/Button"
import { Input } from "@/components/ui/Input"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"

export default function NewPostPage() {
  const [title, setTitle] = useState("")
  const [content, setContent] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const router = useRouter()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim() || !content.trim()) return

    setLoading(true)
    setError("")

    try {
      const res = await fetch("/api/forum", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, content }),
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.error)

      router.push(`/forum/${data.id}`)
    } catch (err: any) {
      setError(err.message ?? "Failed to create post")
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-2xl flex flex-col gap-6">
      <div>
        <Link href="/forum" className="flex items-center gap-1.5 text-sm text-zinc-500 hover:text-zinc-300 mb-4">
          <ArrowLeft className="size-4" /> Back to Forum
        </Link>
        <h1 className="text-2xl font-bold text-zinc-100">Create a Post</h1>
        <p className="mt-1 text-zinc-400 text-sm">Describe your issue or question in detail — the more context you give, the better the help</p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4 rounded-xl border border-zinc-800 bg-zinc-900 p-6">
        <Input
          label="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. RTX 4080 crashing on boot after driver update"
          required
        />
        <div className="flex flex-col gap-1">
          <label className="text-sm text-zinc-400">Details</label>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Describe the issue, what you've tried, your system specs..."
            rows={8}
            required
            className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-violet-500 resize-none"
          />
        </div>
        {error && <p className="text-sm text-red-400">{error}</p>}
        <div className="flex justify-end gap-3">
          <Button variant="secondary" type="button" onClick={() => router.back()}>Cancel</Button>
          <Button type="submit" loading={loading} disabled={!title.trim() || !content.trim()}>
            Post Question
          </Button>
        </div>
      </form>
    </div>
  )
}
