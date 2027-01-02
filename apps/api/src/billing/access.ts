const premium = new Set(["PricingBlock", "TestimonialsBlock"])
function record(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value)
}
function paidNodes(content: unknown) {
  const result = new Map<string, string>()
  if (!record(content)) return result
  const page = content.version === 2 ? content.page : content
  if (!record(page)) return result
  for (const [id, node] of Object.entries(page)) {
    if (!record(node)) continue
    const kind = record(node.type) ? node.type.resolvedName : node.type
    if (typeof kind === "string" && premium.has(kind)) result.set(id, kind)
  }
  return result
}

// Existing paid nodes may be edited, moved or removed after expiry.
export function needsPro(next: unknown, previous?: unknown) {
  const added = paidNodes(next)
  if (!added.size) return false
  const saved = paidNodes(previous)
  for (const [id, kind] of added) if (saved.get(id) !== kind) return true
  return false
}
