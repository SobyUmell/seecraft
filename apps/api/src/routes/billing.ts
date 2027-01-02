import { prisma } from "@repo/db"
import { Hono } from "hono"
import { HTTPException } from "hono/http-exception"
import { z } from "zod"
import { config } from "../config.js"
import type { AppBindings } from "../types.js"
import { authMiddleware } from "../middleware/auth.js"
import {
  checkoutOrder,
  pendingKey,
  reconcile,
  subscription,
} from "../billing/service.js"
import { enabled, sandbox } from "../billing/yookassa.js"

export const billingRouter = new Hono<AppBindings>()
const origin = config.trustedOrigins[0]!
billingRouter.post("/webhook", async (c) => {
  const { object } = z
    .object({ object: z.object({ id: z.string().min(1) }) })
    .parse(await c.req.json())
  const order = await prisma.proPayment.findUnique({
    where: { providerId: object.id },
  })
  // The notification is only a hint. Never trust its status or amount.
  if (order?.status === "pending" && order.sandbox === sandbox)
    await reconcile(order, origin)
  return c.json({ received: true })
})
billingRouter.use("*", authMiddleware)
billingRouter.get("/", async (c) => {
  const userId = c.get("auth").userId
  const pending = await prisma.proPayment.findUnique({
    where: { pendingKey: pendingKey(userId) },
    select: { id: true },
  })
  c.header("Cache-Control", "no-store")
  return c.json({
    ...(await subscription(userId)),
    pending: !!pending,
    enabled,
    sandbox,
  })
})
billingRouter.post("/:action", async (c) => {
  if (!config.trustedOrigins.includes(c.req.header("origin") ?? ""))
    throw new HTTPException(403)
  if (!enabled)
    throw new HTTPException(503, { message: "Checkout unavailable" })
  const userId = c.get("auth").userId
  const action = z.enum(["checkout", "check"]).parse(c.req.param("action"))
  const requested = c.req.query("order")
  const order =
    action === "checkout"
      ? await checkoutOrder(userId)
      : requested
        ? await prisma.proPayment.findFirst({
            where: { id: requested, userId, sandbox },
          })
        : await prisma.proPayment.findUnique({
            where: { pendingKey: pendingKey(userId) },
          })
  if (!order || (!order.providerId && action === "check"))
    return c.json({ status: "unknown", url: null })
  if (order.status !== "pending")
    return c.json({ status: order.status, url: null })
  return c.json(await reconcile(order, origin))
})
