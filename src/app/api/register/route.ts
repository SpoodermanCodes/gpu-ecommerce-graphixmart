import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"
import { users } from "@/lib/db/schema"
import { eq } from "drizzle-orm"
import bcrypt from "bcryptjs"
import { z } from "zod"
import { randomUUID } from "crypto"

const registerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
})

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const parsed = registerSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid input" }, { status: 400 })
    }

    const { name, email, password } = parsed.data

    const existing = await db.query.users.findFirst({ where: eq(users.email, email) })
    if (existing) {
      return NextResponse.json({ error: "Email already in use" }, { status: 409 })
    }

    const hashed = await bcrypt.hash(password, 12)

    const [user] = await db
      .insert(users)
      .values({ id: randomUUID(), name, email, password: hashed })
      .returning({ id: users.id, name: users.name, email: users.email })

    return NextResponse.json(user, { status: 201 })
  } catch (err) {
    console.error("[POST /api/register]", err)
    return NextResponse.json({ error: "Registration failed" }, { status: 500 })
  }
}
