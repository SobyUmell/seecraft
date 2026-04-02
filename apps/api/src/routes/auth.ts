import { prisma } from "@repo/db"
import bcrypt from "bcryptjs"
import { Hono } from "hono"
import { HTTPException } from "hono/http-exception"
import { z } from "zod"
import { createAccessToken } from "../lib/auth.js"
import { authMiddleware } from "../middleware/auth.js"
import type { AppBindings } from "../types.js"

const registerSchema = z.object({
  email: z.email(),
  password: z.string().min(8),
  displayName: z.string().min(2).max(60),
})

const loginSchema = z.object({
  email: z.email(),
  password: z.string().min(8),
})

export const authRouter = new Hono<AppBindings>()

authRouter.post("/register", async (c) => {
  const body = await c.req.json()
  const payload = registerSchema.parse(body)
  const existingUser = await prisma.user.findUnique({
    where: { email: payload.email },
  })

  if (existingUser) {
    throw new HTTPException(409, { message: "User already exists" })
  }

  const passwordHash = await bcrypt.hash(payload.password, 10)

  const user = await prisma.user.create({
    data: {
      email: payload.email,
      displayName: payload.displayName,
      passwordHash,
    },
  })

  const token = await createAccessToken({
    sub: user.id,
    email: user.email,
  })

  return c.json(
    {
      token,
      user: {
        id: user.id,
        email: user.email,
        displayName: user.displayName,
      },
    },
    201
  )
})

authRouter.post("/login", async (c) => {
  const body = await c.req.json()
  const payload = loginSchema.parse(body)
  const user = await prisma.user.findUnique({
    where: { email: payload.email },
  })

  if (!user) {
    throw new HTTPException(401, { message: "Invalid credentials" })
  }

  const isValidPassword = await bcrypt.compare(
    payload.password,
    user.passwordHash
  )
  if (!isValidPassword) {
    throw new HTTPException(401, { message: "Invalid credentials" })
  }

  const token = await createAccessToken({
    sub: user.id,
    email: user.email,
  })

  return c.json({
    token,
    user: {
      id: user.id,
      email: user.email,
      displayName: user.displayName,
    },
  })
})

authRouter.get("/me", authMiddleware, async (c) => {
  const auth = c.get("auth")
  const user = await prisma.user.findUnique({
    where: { id: auth.userId },
    select: { id: true, email: true, displayName: true },
  })

  if (!user) {
    throw new HTTPException(404, { message: "User not found" })
  }

  return c.json(user)
})
