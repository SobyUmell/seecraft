import type { Context, Next } from "hono"
import { HTTPException } from "hono/http-exception"
import { verifyAccessToken } from "../lib/auth.js"
import type { AppBindings } from "../types.js"

export async function authMiddleware(
  c: Context<AppBindings>,
  next: Next
): Promise<void> {
  const authHeader = c.req.header("Authorization")

  if (!authHeader?.startsWith("Bearer ")) {
    throw new HTTPException(401, { message: "Missing authorization header" })
  }

  const token = authHeader.replace("Bearer ", "")

  try {
    const payload = await verifyAccessToken(token)
    c.set("auth", {
      userId: payload.sub,
      email: payload.email,
    })
    await next()
  } catch {
    throw new HTTPException(401, { message: "Invalid token" })
  }
}
