import { z } from "zod"
import { HTTPException } from "hono/http-exception"
import type { ProPayment } from "@repo/db"

export const sandbox = process.env.YOOKASSA_MODE === "test"
const shop = process.env.YOOKASSA_SHOP_ID
const key = process.env.YOOKASSA_SECRET_KEY
export const enabled = !!(
  shop &&
  key &&
  (sandbox || process.env.YOOKASSA_MODE === "live") &&
  key.startsWith(sandbox ? "test_" : "live_")
)
const amount = { value: "499.00", currency: "RUB" }

export function renewalDate(previous: Date | null, now: Date) {
  const date = new Date(previous && previous > now ? previous : now)
  const day = date.getUTCDate()
  date.setUTCMonth(date.getUTCMonth() + 2, 0)
  date.setUTCDate(Math.min(day, date.getUTCDate()))
  return date
}

const paymentSchema = z.object({
  id: z.string().min(1),
  test: z.boolean(),
  paid: z.boolean(),
  status: z.enum(["pending", "waiting_for_capture", "succeeded", "canceled"]),
  amount: z.object({
    currency: z.literal(amount.currency),
    value: z.literal(amount.value),
  }),
  metadata: z.object({ orderId: z.string() }),
  confirmation: z
    .object({ confirmation_url: z.url({ protocol: /^https$/ }).optional() })
    .optional(),
})
export function verifiedPayment(
  raw: unknown,
  order: Pick<ProPayment, "id" | "providerId" | "sandbox">
) {
  const result = paymentSchema.safeParse(raw)
  if (
    !result.success ||
    result.data.metadata.orderId !== order.id ||
    result.data.test !== order.sandbox ||
    (order.providerId && result.data.id !== order.providerId) ||
    (result.data.status === "succeeded" && !result.data.paid)
  )
    throw new HTTPException(502, { message: "Payment verification failed" })
  return result.data
}

export async function fetchPayment(order: ProPayment, origin: string) {
  if (!enabled || order.sandbox !== sandbox)
    throw new HTTPException(503, { message: "Checkout unavailable" })
  const headers: Record<string, string> = {
    Authorization: "Basic " + Buffer.from(shop + ":" + key).toString("base64"),
  }
  const id = order.providerId
  if (!id) {
    headers["Idempotence-Key"] = order.id
    headers["Content-Type"] = "application/json"
  }
  try {
    const response = await fetch(
      "https://api.yookassa.ru/v3/payments" +
        (id ? "/" + encodeURIComponent(id) : ""),
      {
        method: id ? "GET" : "POST",
        headers,
        redirect: "error",
        signal: AbortSignal.timeout(12000),
        body: id
          ? undefined
          : JSON.stringify({
              amount,
              capture: true,
              description: "SeeCraft Pro — 1 месяц",
              metadata: { orderId: order.id },
              confirmation: {
                type: "redirect",
                return_url: new URL(
                  "/?billing=return&order=" + encodeURIComponent(order.id),
                  origin
                ).href,
              },
            }),
      }
    )
    if (response.ok) return verifiedPayment(await response.json(), order)
  } catch {}
  throw new HTTPException(502, {
    message: "Could not verify payment with YooKassa",
  })
}
