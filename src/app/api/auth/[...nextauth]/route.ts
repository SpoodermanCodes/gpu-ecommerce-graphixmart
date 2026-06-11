import { NextRequest, NextResponse } from "next/server"

// demo mode — real auth requires NEXTAUTH_SECRET in .env.local
export async function GET() {
  return NextResponse.json({ user: null })
}

export async function POST(req: NextRequest) {
  return NextResponse.json({ user: null })
}
