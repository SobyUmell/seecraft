import { needsPro } from "./access.js"
import { prisma, type ProPayment } from "@repo/db"
import { HTTPException } from "hono/http-exception"
import { sandbox, fetchPayment, renewalDate } from "./yookassa.js"

export async function subscription(userId: string) {
  const row = await prisma.subscription.findUnique({
    where: { userId_sandbox: { userId, sandbox } },
  })
  return {
    active: !!row && row.expiresAt.getTime() > Date.now(),
    expiresAt: row?.expiresAt ?? null,
  }
}

export const pendingKey = (userId: string) => JSON.stringify([sandbox, userId])

export async function checkoutOrder(userId: string) {
  const key = pendingKey(userId)
  // Never retry an ambiguous create after the provider's idempotence window.
  await prisma.proPayment.updateMany({
    where: {
      pendingKey: key,
      providerId: null,
      createdAt: { lt: new Date(Date.now() - 23 * 3600000) },
    },
    data: { pendingKey: null, status: "unconfirmed" },
  })
  return prisma.proPayment.upsert({
    where: { pendingKey: key },
    create: { userId, sandbox, pendingKey: key },
    update: { userId },
  })
}

export async function reconcile(order: ProPayment, origin: string) {
  const payment = await fetchPayment(order, origin)
  const { userId, id } = order
  const status = payment.status
  await prisma.$transaction(async (tx) => {
    // Only one callback may claim a pending payment, even on parallel retries.
    const claimed = await tx.proPayment.updateMany({
      where: {
        id,
        status: "pending",
        OR: [{ providerId: null }, { providerId: payment.id }],
      },
      data: {
        providerId: payment.id,
        ...(status === "succeeded" || status === "canceled"
          ? { status, pendingKey: null }
          : {}),
      },
    })
    if (!claimed.count || status !== "succeeded") return
    const where = { userId_sandbox: { userId, sandbox } }
    const current = await tx.subscription.findUnique({ where })
    const expiresAt = renewalDate(current?.expiresAt ?? null, new Date())
    await tx.subscription.upsert({
      where,
      create: { userId, sandbox, expiresAt },
      update: { expiresAt },
    })
  })
  const url = payment.confirmation?.confirmation_url
  if (status === "pending" && !url)
    throw new HTTPException(502, { message: "Missing payment confirmation" })
  return { status, url: status === "pending" ? url : null }
}

export async function checkAccess(
  userId: string,
  next: unknown,
  previous?: unknown
) {
  if (needsPro(next, previous) && !(await subscription(userId)).active)
    throw new HTTPException(403, { message: "SeeCraft Pro required" })
}
