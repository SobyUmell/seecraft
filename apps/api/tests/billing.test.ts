import { it, expect } from "vitest"
import { renewalDate, verifiedPayment } from "../src/billing/yookassa.js"

it("extends from the later of today and expiry, clamping month ends in UTC", () => {
  const now = new Date("2028-01-31T12:00Z")
  expect(renewalDate(null, now).toISOString()).toBe("2028-02-29T12:00:00.000Z")
  expect(renewalDate(new Date("2027-01-01"), now)).toEqual(
    renewalDate(null, now)
  )
  expect(renewalDate(new Date("2028-03-31"), now).toISOString()).toBe(
    "2028-04-30T00:00:00.000Z"
  )
})
it("binds paid status to the exact order, provider id, environment and price", () => {
  const order = { id: "order", providerId: "provider", sandbox: false }
  const paid = {
    id: "provider",
    test: false,
    status: "succeeded",
    paid: true,
    metadata: { orderId: "order" },
    amount: { currency: "RUB", value: "499.00" },
  }
  expect(verifiedPayment(paid, order).status).toBe("succeeded")
  for (const change of [
    { test: true },
    { paid: false },
    { id: "different" },
    { metadata: {} },
    { amount: { currency: "USD", value: "499.00" } },
    { amount: { currency: "RUB", value: "1.00" } },
  ]) {
    expect(() => verifiedPayment({ ...paid, ...change }, order)).toThrow()
  }
})

import { needsPro } from "../src/billing/access.js"
import { libraryBlocks } from "../../web/src/entities/block/model/library.js"
it("protects new Pro inserts while keeping prior blocks editable in both formats", () => {
  for (const [kind, def] of Object.entries(libraryBlocks)) {
    const page = { ROOT: { nodes: ["a"] }, a: { type: { resolvedName: kind } } }
    const content = { version: 2, page }
    expect(needsPro(content)).toBe(def.access === "pro")
    expect(needsPro(page)).toBe(def.access === "pro")
    expect(
      needsPro(
        { ...page, a: { type: kind, props: { text: "changed" } } },
        content
      )
    ).toBe(false)
    expect(needsPro({ ...page, b: page.a }, page)).toBe(def.access === "pro")
  }
})
