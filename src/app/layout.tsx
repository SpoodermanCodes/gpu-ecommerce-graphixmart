import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import { Navbar } from "@/components/layout/Navbar"
import { RAGAssistant } from "@/components/search/RAGAssistant"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "Duncan — GPU Store",
  description: "Find, compare and buy the best graphics cards. AI-powered search and recommendations.",
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.className} bg-zinc-950 text-zinc-100 min-h-screen`}>
        <Navbar />
        <main className="mx-auto max-w-7xl px-4 py-8">{children}</main>
        <RAGAssistant />
      </body>
    </html>
  )
}
