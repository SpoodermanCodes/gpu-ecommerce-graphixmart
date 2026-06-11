import { NextResponse } from "next/server"

// demo mode — Inngest background jobs require INNGEST_EVENT_KEY in .env.local
export async function GET() {
  return NextResponse.json({ message: "Inngest not configured — add INNGEST_EVENT_KEY to enable background jobs" })
}

export async function POST() {
  return NextResponse.json({ message: "Inngest not configured" })
}

export async function PUT() {
  return NextResponse.json({ message: "Inngest not configured" })
}
