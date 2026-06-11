"use client"

import { useState } from "react"
import { Bot, Send, X, ChevronDown } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/Button"
import { formatPrice } from "@/lib/utils"
import type { RAGResponse } from "@/types"

const STARTER_QUESTIONS = [
  "What's the best GPU for 4K gaming under $800?",
  "Compare NVIDIA and AMD mid-range options",
  "Which GPU is best for AI/ML workloads?",
  "Best value GPU right now?",
]

export function RAGAssistant() {
  const [open, setOpen] = useState(false)
  const [question, setQuestion] = useState("")
  const [response, setResponse] = useState<RAGResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  async function ask(q: string) {
    if (!q.trim() || loading) return
    setLoading(true)
    setError("")
    setResponse(null)

    try {
      const res = await fetch("/api/rag", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: q }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      setResponse(data)
    } catch (err: any) {
      setError(err.message ?? "Something went wrong")
    } finally {
      setLoading(false)
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    ask(question)
  }

  return (
    <>
      {/* floating trigger */}
      <button
        onClick={() => setOpen(true)}
        className="fixed bottom-6 right-6 flex items-center gap-2 rounded-full bg-violet-600 px-4 py-3 text-sm font-medium text-white shadow-lg hover:bg-violet-700 transition-colors z-40"
      >
        <Bot className="size-4" />
        Ask AI
      </button>

      {open && (
        <div className="fixed bottom-6 right-6 z-50 w-[380px] rounded-2xl border border-zinc-700 bg-zinc-900 shadow-2xl flex flex-col overflow-hidden">
          {/* header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-800">
            <div className="flex items-center gap-2">
              <Bot className="size-5 text-violet-400" />
              <span className="font-semibold text-zinc-100 text-sm">GPU Assistant</span>
            </div>
            <button onClick={() => setOpen(false)} className="text-zinc-500 hover:text-zinc-300">
              <X className="size-4" />
            </button>
          </div>

          <div className="flex flex-col gap-4 p-4 overflow-y-auto max-h-[420px]">
            {!response && !loading && (
              <>
                <p className="text-sm text-zinc-400">Ask me anything about GPUs in our catalog — I'll find the best match for you.</p>
                <div className="flex flex-col gap-2">
                  {STARTER_QUESTIONS.map((q) => (
                    <button
                      key={q}
                      onClick={() => { setQuestion(q); ask(q) }}
                      className="rounded-lg border border-zinc-700 px-3 py-2 text-left text-sm text-zinc-300 hover:border-violet-500/50 hover:bg-zinc-800 transition-colors"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </>
            )}

            {loading && (
              <div className="flex items-center gap-3 text-sm text-zinc-400">
                <span className="size-5 rounded-full border-2 border-violet-500 border-t-transparent animate-spin" />
                Searching the catalog...
              </div>
            )}

            {error && <p className="text-sm text-red-400">{error}</p>}

            {response && (
              <div className="flex flex-col gap-3">
                <div className="rounded-lg bg-zinc-800 p-3 text-sm text-zinc-100 leading-relaxed">
                  {response.answer}
                </div>
                {response.sources.length > 0 && (
                  <div className="flex flex-col gap-1.5">
                    <p className="text-xs text-zinc-500">Based on:</p>
                    {response.sources.map((s) => (
                      <Link
                        key={s.id}
                        href={`/products/${s.id}`}
                        onClick={() => setOpen(false)}
                        className="flex items-center justify-between rounded-lg border border-zinc-700 px-3 py-2 text-sm hover:border-violet-500/50 hover:bg-zinc-800 transition-colors"
                      >
                        <span className="text-zinc-200 truncate">{s.name}</span>
                        <span className="text-zinc-400 ml-2 shrink-0">{formatPrice(s.price)}</span>
                      </Link>
                    ))}
                  </div>
                )}
                <button
                  onClick={() => { setResponse(null); setQuestion("") }}
                  className="flex items-center gap-1 text-xs text-zinc-500 hover:text-zinc-300"
                >
                  <ChevronDown className="size-3" /> Ask another question
                </button>
              </div>
            )}
          </div>

          {/* input */}
          <form onSubmit={handleSubmit} className="flex gap-2 border-t border-zinc-800 p-3">
            <input
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="e.g. best GPU for Stable Diffusion..."
              className="flex-1 rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:ring-1 focus:ring-violet-500"
            />
            <Button type="submit" size="sm" loading={loading} disabled={!question.trim()}>
              <Send className="size-4" />
            </Button>
          </form>
        </div>
      )}
    </>
  )
}
