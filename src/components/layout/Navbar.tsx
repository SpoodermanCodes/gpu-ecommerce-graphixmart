import Link from "next/link"
import { auth } from "@/lib/auth"
import { SearchBar } from "@/components/search/SearchBar"
import { Cpu, MessageSquare, GitCompare, Download, LogIn } from "lucide-react"

export async function Navbar() {
  const session = await auth()

  return (
    <header className="sticky top-0 z-30 border-b border-zinc-800 bg-zinc-950/90 backdrop-blur-sm">
      <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3">
        <Link href="/" className="flex items-center gap-2 font-bold text-zinc-100 shrink-0">
          <Cpu className="size-5 text-violet-400" />
          Duncan
        </Link>

        <div className="flex-1">
          <SearchBar />
        </div>

        <nav className="flex items-center gap-1 shrink-0">
          <Link href="/products" className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-colors">
            GPUs
          </Link>
          <Link href="/compare" className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-colors">
            <GitCompare className="size-4" /> Compare
          </Link>
          <Link href="/drivers" className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-colors">
            <Download className="size-4" /> Drivers
          </Link>
          <Link href="/forum" className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-colors">
            <MessageSquare className="size-4" /> Forum
          </Link>

          {session?.user ? (
            <Link href="/profile" className="ml-1 flex items-center gap-2 rounded-lg border border-zinc-700 px-3 py-2 text-sm text-zinc-300 hover:border-zinc-500 transition-colors">
              {session.user.name?.split(" ")[0]}
              {(session.user as any).role === "admin" && (
                <span className="text-xs text-violet-400">Admin</span>
              )}
            </Link>
          ) : (
            <Link href="/login" className="ml-1 flex items-center gap-1.5 rounded-lg bg-violet-600 px-3 py-2 text-sm font-medium text-white hover:bg-violet-700 transition-colors">
              <LogIn className="size-4" /> Sign In
            </Link>
          )}
        </nav>
      </div>
    </header>
  )
}
