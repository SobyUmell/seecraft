import { z } from "zod"

// Keep unknown Craft.js fields and custom block properties across saves.
const properties = z.record(z.string(), z.unknown())
const node = z.looseObject({
  type: z
    .union([z.string(), z.looseObject({ resolvedName: z.string().optional() })])
    .optional(),
  props: z
    .looseObject({
      responsive: z.record(z.string(), properties).optional(),
    })
    .optional(),
  nodes: z.array(z.string()).optional(),
  linkedNodes: z.record(z.string(), z.string()).optional(),
})

const page = z.record(z.string(), node).refine((tree) => {
  // Iterative traversal avoids recursion on deep layouts. Legacy dangling
  // references are filtered by the editor's existing migration.
  const incoming = new Map(Object.keys(tree).map((id) => [id, 0]))
  const children = (id: string) => [
    ...(tree[id]?.nodes ?? []),
    ...Object.values(tree[id]?.linkedNodes ?? {}),
  ]
  for (const id of incoming.keys()) {
    for (const child of children(id)) {
      const count = incoming.get(child)
      if (count !== undefined) incoming.set(child, count + 1)
    }
  }
  const queue = [...incoming.keys()].filter((id) => incoming.get(id) === 0)
  for (const id of queue) {
    for (const child of children(id)) {
      const count = incoming.get(child)
      if (count === undefined) continue
      incoming.set(child, count - 1)
      if (count === 1) queue.push(child)
    }
  }
  return queue.length === incoming.size
}, "Circular block reference")

const event = z.looseObject({
  id: z.string(),
  sourceNodeId: z.string(),
  position: z.looseObject({ x: z.number(), y: z.number() }).optional(),
})
const versionTwo = z.looseObject({
  version: z.literal(2),
  page,
  logic: z.looseObject({ events: z.array(event).optional() }).optional(),
})

const documentShape = z.union([versionTwo, page])
export const projectContentSchema = z
  .record(z.string(), z.json())
  .refine(
    (value) => documentShape.safeParse(value).success,
    "Invalid project content"
  )

// New library entries must be self-contained. Keep legacy project reads permissive.
export const templateContentSchema = z
  .record(z.string(), z.json())
  .refine((value) => {
    const parsed = versionTwo.safeParse(value)
    if (!parsed.success || !parsed.data.logic?.events) return false
    const tree = parsed.data.page
    const queue = ["ROOT"]
    const seen = new Set<string>()
    for (const id of queue) {
      const block = tree[id]
      if (!Object.hasOwn(tree, id) || !block?.type || seen.has(id)) return false
      seen.add(id)
      queue.push(
        ...(block.nodes ?? []),
        ...Object.values(block.linkedNodes ?? {})
      )
    }
    return (
      seen.size === Object.keys(tree).length &&
      parsed.data.logic.events.every((e) => seen.has(e.sourceNodeId))
    )
  }, "Expected a complete template tree")
