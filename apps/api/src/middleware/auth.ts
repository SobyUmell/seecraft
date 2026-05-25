import type { Context, Next } from "hono"
import { HTTPException } from "hono/http-exception"
import { auth } from "../lib/auth.js"
import type { AppBindings } from "../types.js"

export async function authMiddleware(
  c: Context<AppBindings>,
  next: Next
): Promise<void> {
  const session = await auth.api.getSession({
    headers: c.req.raw.headers,
  })

  if (!session) {
    throw new HTTPException(401, { message: "Unauthorized" })
  }

  c.set("auth", {
    userId: session.user.id,
    email: session.user.email,
  })
  await next()
}
