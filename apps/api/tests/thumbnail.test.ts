import { it, expect } from "vitest"
import { thumbnail } from "../src/routes/thumbnail.js"

it("bounds legacy and v2 thumbnails without changing source documents", () => {
  const children = Array.from({ length: 80 }, (_, i) => String(i))
  const tree = {
    ROOT: { type: "Canvas", nodes: children },
    ...Object.fromEntries(
      children.map((id) => [
        id,
        {
          type: "Text",
          props: { text: id, responsive: { mobile: {} } },
          custom: { private: true },
        },
      ])
    ),
  }
  const original = structuredClone(tree)
  const preview = thumbnail(tree)!
  expect(Object.keys(preview)).toHaveLength(40)
  expect(preview["0"]).toEqual({
    type: "Text",
    props: { text: "0" },
    nodes: [],
  })
  expect(thumbnail({ version: 2, page: tree, logic: { events: [] } })).toEqual(
    preview
  )
  expect(tree).toEqual(original)
  expect(thumbnail({})).toBeNull()
})
