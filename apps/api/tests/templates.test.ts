import { describe, it, expect } from "vitest"
import {
  snapshot,
  instantiateSection,
  starterLibrary,
} from "../../web/src/entities/project/model/templates.js"
import { en } from "../../web/src/shared/i18n/en.js"
import { ru } from "../../web/src/shared/i18n/ru.js"
import { templateContentSchema } from "../src/routes/content-schema.js"
import type { EditorProjectContent } from "../../web/src/entities/project/model/content.js"

describe("templates", () => {
  it("rejects missing and shared children in saved copies", () => {
    const content = starterLibrary(en).sections[0]!.content
    const children = content.page.ROOT!.nodes!
    children.push("missing")
    expect(templateContentSchema.safeParse(content).success).toBe(false)
    children.pop()
    children.push(children[0]!)
    expect(templateContentSchema.safeParse(content).success).toBe(false)
  })
  it("copies only the selected branch, including linked nodes and relevant events", () => {
    const content: EditorProjectContent = {
      version: 2,
      page: {
        ROOT: { nodes: ["a", "b"] },
        a: {
          type: "CanvasBlock",
          parent: "ROOT",
          nodes: ["c"],
          linkedNodes: { slot: "d" },
        },
        b: { type: "ButtonBlock" },
        c: {
          type: "TextBlock",
          parent: "a",
          props: { responsive: { mobile: { fontSize: 12 } } },
        },
        d: { type: "BadgeBlock", parent: "a" },
      },
      logic: {
        events: ["a", "b", "c"].map((id) => ({
          id,
          sourceNodeId: id,
          eventType: "click",
          position: { x: 1, y: 2 },
        })),
      },
    }
    const original = structuredClone(content)
    const section = snapshot(content, "a")
    const one = instantiateSection(section)
    const two = instantiateSection(section)
    const root = one.page[one.rootId]!
    expect(root.parent).toBe("ROOT")
    expect(Object.keys(one.page)).toHaveLength(3)
    expect(one.page[root.linkedNodes!.slot!]!.parent).toBe(one.rootId)
    expect(one.events.map((event) => event.sourceNodeId)).toEqual([
      one.rootId,
      root.nodes![0],
    ])
    expect(one.events[0]!.id).not.toBe(two.events[0]!.id)
    expect(Object.keys(two.page).some((key) => key in one.page)).toBe(false)
    one.page[root.nodes![0]!]!.props!.responsive = {}
    expect(two.page[two.page[two.rootId]!.nodes![0]!]!.props).toEqual(
      original.page.c!.props
    )
    expect(content).toEqual(original)
  })
  it("creates valid localized starter documents with unique IDs", () => {
    for (const t of [en, ru]) {
      const { sections, pages, proSections, proPages } = starterLibrary(t)
      expect(pages.length).toBeGreaterThanOrEqual(3)
      for (const { content } of [
        ...sections,
        ...pages,
        ...proSections,
        ...proPages,
      ]) {
        expect(templateContentSchema.parse(content)).toEqual(content)
        for (const [id, node] of Object.entries(content.page)) {
          for (const child of node.nodes ?? [])
            expect(content.page[child]?.parent).toBe(id)
        }
      }
    }
  })
})
