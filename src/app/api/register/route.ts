import { NextResponse } from "next/server"

// demo mode — real registration requires DATABASE_URL in .env.local
export async function POST() {
  return NextResponse.json(
    { error: "Registration requires a database connection. Add DATABASE_URL to .env.local to enable." },
    { status: 503 }
  )
}
