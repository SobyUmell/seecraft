import { describe, expect, it } from "vitest"
import {
  libraryBlocks,
  safeLink,
} from "../../web/src/entities/block/model/library.js"
import { en } from "../../web/src/shared/i18n/en.js"
import { ru } from "../../web/src/shared/i18n/ru.js"
import { projectContentSchema } from "../src/routes/content-schema.js"

describe("registered library blocks", () => {
  it("uses unique preset IDs and preserves localized defaults in the project format", () => {
    const definitions = Object.entries(libraryBlocks)
    expect(new Set(definitions.map(([, def]) => def.id)).size).toBe(
      definitions.length
    )
    for (const t of [en, ru]) {
      for (const [resolvedName, def] of definitions) {
        expect(t[def.title]).toBeTruthy()
        const doc = {
          version: 2,
          page: {
            ROOT: { type: "CanvasBlock", nodes: ["child"] },
            child: {
              type: { resolvedName },
              props: def.defaults(t),
              parent: "ROOT",
            },
          },
          logic: { events: [] },
        }
        expect(
          projectContentSchema.parse(JSON.parse(JSON.stringify(doc)))
        ).toEqual(doc)
      }
    }
  })
  it("allows web and contact links but rejects unsupported schemes", () => {
    for (const url of [
      "https://example.com",
      "/shop",
      "#pricing",
      "tel:+123",
      "mailto:hi@example.com",
    ])
      expect(safeLink(url)).toBe(url)
    for (const url of [
      "javascript:void(0)",
      "data:text/plain,test",
      "//example.com",
      "",
    ])
      expect(safeLink(url)).toBeUndefined()
  })
})
