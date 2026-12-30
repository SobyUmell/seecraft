import { describe, expect, it } from "vitest"
import { projectSchema } from "../src/routes/project-schemas.js"
import { normalizeExistingEditorProjectContent } from "../../web/src/entities/project/model/content.js"
import { collectFeedback } from "../../web/src/entities/feedback/lib/collect-feedback.js"

const page = {
  ROOT: { type: "Canvas", nodes: ["text"] },
  text: {
    type: "Text",
    props: {
      text: "Hello",
      responsive: { mobile: { fontSize: 16 } },
      extra: true,
    },
  },
}

describe("project compatibility", () => {
  it.each([page, { version: 2, page, logic: { events: [] }, extra: "keep" }])(
    "preserves stored properties and migrates legacy names only in memory",
    (content) => {
      const original = structuredClone(content)
      const saved = projectSchema.parse({ title: "Project", content }).content
      expect(saved).toEqual(original)
      const normalized = normalizeExistingEditorProjectContent(saved)
      expect(normalized?.page.text?.props).toEqual(page.text.props)
      expect(normalized?.page.ROOT?.type).toBe("CanvasBlock")
      expect(content).toEqual(original)
    }
  )
  it.each([
    null,
    [],
    "bad",
    { version: 2, page: null },
    { ROOT: { nodes: "bad" } },
    { ROOT: { nodes: ["ROOT"] } },
    { version: 2, page, logic: { events: "bad" } },
  ])("rejects malformed content %j", (content) => {
    expect(projectSchema.safeParse({ title: "Project", content }).success).toBe(
      false
    )
  })
  it("preserves repeated fields without overwriting existing names", () => {
    const data = new FormData()
    data.append("email", "one")
    data.append("email", "two")
    data.append("email_2", "three")
    expect(collectFeedback(data)).toEqual({
      email: "one",
      email_3: "two",
      email_2: "three",
    })
  })
})
