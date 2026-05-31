import assert from "node:assert/strict"
import { describe, it } from "node:test"
import { normalizeEmail } from "../../web/src/features/auth/model/normalize-email.js"
import { resolveResponsiveProps } from "../../web/src/widgets/editor/ui/editor-responsive.js"
import { projectSchema, publishSchema } from "../src/routes/project-schemas.js"

describe("PDF unit test cases", () => {
  it("UT-AUTH-001 normalizes email before auth request", () => {
    assert.equal(normalizeEmail("  TEST.User@EXAMPLE.COM  "), "test.user@example.com")
  })

  it("UT-PROJ-001 rejects one-character project titles", () => {
    const result = projectSchema.safeParse({
      title: "A",
      content: {},
    })

    assert.equal(result.success, false)
    assert.equal(result.error.issues[0]?.code, "too_small")
    assert.equal(result.error.issues[0]?.path[0], "title")
  })

  it("UT-PUBLISH-001 rejects non-boolean publish flags", () => {
    const result = publishSchema.safeParse({
      isPublished: "yes",
    })

    assert.equal(result.success, false)
    assert.equal(result.error.issues[0]?.path[0], "isPublished")
  })

  it("UT-RESP-001 resolves viewport-specific responsive props", () => {
    const props = {
      text: "desktop text",
      responsive: {
        tablet: { text: "tablet text" },
        mobile: { text: "mobile text" },
      },
    }

    assert.equal(resolveResponsiveProps(props, "desktop").text, "desktop text")
    assert.equal(resolveResponsiveProps(props, "tablet").text, "tablet text")
    assert.equal(resolveResponsiveProps(props, "mobile").text, "mobile text")
  })
})
