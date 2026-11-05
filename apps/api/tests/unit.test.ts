import { describe, expect, it } from "vitest"
import { defaultEditorContent } from "../../web/src/entities/project/model/default-content.js"
import { normalizeEmail } from "../../web/src/features/auth/model/normalize-email.js"
import { createMediaUploadResult } from "../../web/src/shared/api/uploadthing/media-upload-result.js"
import { resolveResponsiveProps } from "../../web/src/entities/block/lib/responsive.js"
import {
  feedbackSchema,
  projectSchema,
  publishSchema,
} from "../src/routes/project-schemas.js"

describe("AUTH", () => {
  it("UT-AUTH-001 normalizes email with spaces and uppercase letters", () => {
    expect(normalizeEmail(" TEST.User@EXAMPLE.COM ")).toBe(
      "test.user@example.com"
    )
  })

  it("UT-AUTH-002 normalizes whitespace-only email to an empty string", () => {
    expect(normalizeEmail("   ")).toBe("")
  })

  it("UT-AUTH-003 keeps an already normalized email unchanged", () => {
    expect(normalizeEmail("user@example.com")).toBe("user@example.com")
  })
})

describe("PROJECT", () => {
  it("UT-PROJ-001 rejects a too short project title", () => {
    const result = projectSchema.safeParse({ title: "A", content: {} })

    expect(result.success).toBe(false)
    expect(result.error?.issues[0]?.path).toEqual(["title"])
  })

  it("UT-PROJ-002 accepts valid project data", () => {
    const result = projectSchema.safeParse({
      title: "Landing page",
      description: "Lead generation page",
      content: { version: 2, page: {}, logic: { events: [] } },
    })

    expect(result.success).toBe(true)
  })

  it("UT-PROJ-003 rejects a too long project title", () => {
    const result = projectSchema.safeParse({
      title: "A".repeat(121),
      content: {},
    })

    expect(result.success).toBe(false)
    expect(result.error?.issues[0]?.path).toEqual(["title"])
  })

  it("UT-PROJ-004 rejects a too long project description", () => {
    const result = projectSchema.safeParse({
      title: "Landing page",
      description: "D".repeat(501),
      content: {},
    })

    expect(result.success).toBe(false)
    expect(result.error?.issues[0]?.path).toEqual(["description"])
  })

  it("UT-PROJ-005 accepts project data without description", () => {
    const result = projectSchema.safeParse({
      title: "Landing page",
      content: {},
    })

    expect(result.success).toBe(true)
  })
})

describe("PUBLISH", () => {
  it("UT-PUBLISH-001 rejects a non-boolean publish flag", () => {
    const result = publishSchema.safeParse({ isPublished: "yes" })

    expect(result.success).toBe(false)
    expect(result.error?.issues[0]?.path).toEqual(["isPublished"])
  })

  it("UT-PUBLISH-002 accepts enabled publication", () => {
    expect(publishSchema.safeParse({ isPublished: true }).success).toBe(true)
  })

  it("UT-PUBLISH-003 accepts disabled publication", () => {
    expect(publishSchema.safeParse({ isPublished: false }).success).toBe(true)
  })
})

describe("FORM", () => {
  it("UT-FORM-001 accepts form data with a text value", () => {
    const result = feedbackSchema.safeParse({
      data: { email: "user@example.com" },
    })

    expect(result.success).toBe(true)
  })

  it("UT-FORM-002 accepts form data with a number value", () => {
    const result = feedbackSchema.safeParse({ data: { score: 10 } })

    expect(result.success).toBe(true)
  })

  it("UT-FORM-003 accepts form data with a boolean value", () => {
    const result = feedbackSchema.safeParse({ data: { subscribed: true } })

    expect(result.success).toBe(true)
  })

  it("UT-FORM-004 rejects a payload without data", () => {
    const result = feedbackSchema.safeParse({})

    expect(result.success).toBe(false)
    expect(result.error?.issues[0]?.path).toEqual(["data"])
  })

  it("UT-FORM-005 rejects nested objects in form data", () => {
    const result = feedbackSchema.safeParse({
      data: { nested: { value: "x" } },
    })

    expect(result.success).toBe(false)
    expect(result.error?.issues[0]?.path).toEqual(["data", "nested"])
  })
})

describe("RESPONSIVE", () => {
  it("UT-RESP-001 returns base props for desktop", () => {
    const props = {
      text: "desktop text",
      responsive: { tablet: { text: "tablet text" } },
    }

    expect(resolveResponsiveProps(props, "desktop")).toEqual({
      text: "desktop text",
    })
  })

  it("UT-RESP-002 applies tablet overrides for tablet", () => {
    const props = {
      text: "desktop text",
      responsive: { tablet: { text: "tablet text" } },
    }

    expect(resolveResponsiveProps(props, "tablet")).toEqual({
      text: "tablet text",
    })
  })

  it("UT-RESP-003 applies tablet and mobile overrides for mobile", () => {
    const props = {
      text: "desktop text",
      color: "black",
      responsive: {
        tablet: { text: "tablet text", color: "blue" },
        mobile: { text: "mobile text" },
      },
    }

    expect(resolveResponsiveProps(props, "mobile")).toEqual({
      text: "mobile text",
      color: "blue",
    })
  })

  it("UT-RESP-004 returns base props when responsive is absent", () => {
    expect(resolveResponsiveProps({ text: "desktop text" }, "tablet")).toEqual({
      text: "desktop text",
    })
  })

  it("UT-RESP-005 returns an empty object for undefined props", () => {
    expect(resolveResponsiveProps(undefined, "mobile")).toEqual({})
  })

  it("UT-RESP-006 gives mobile override the highest priority", () => {
    const props = {
      text: "desktop text",
      responsive: {
        tablet: { text: "tablet text" },
        mobile: { text: "mobile text" },
      },
    }

    expect(resolveResponsiveProps(props, "mobile")).toEqual({
      text: "mobile text",
    })
  })
})

describe("MODEL", () => {
  it("UT-MODEL-001 exposes the starting project model envelope", () => {
    expect(defaultEditorContent).toHaveProperty("version")
    expect(defaultEditorContent).toHaveProperty("page")
    expect(defaultEditorContent).toHaveProperty("logic")
  })

  it("UT-MODEL-002 uses model version 2", () => {
    expect(defaultEditorContent.version).toBe(2)
  })

  it("UT-MODEL-003 exposes logic events as an array", () => {
    expect(Array.isArray(defaultEditorContent.logic.events)).toBe(true)
  })

  it("UT-MODEL-004 exposes a page tree with starter nodes", () => {
    expect(defaultEditorContent.page.ROOT).toBeDefined()
    expect(defaultEditorContent.page["node-text-1"]).toBeDefined()
    expect(defaultEditorContent.page["node-button-1"]).toBeDefined()
  })
})

describe("MEDIA", () => {
  it("UT-MEDIA-001 returns image upload result fields", () => {
    const file = {
      name: "hero.png",
      type: "image/png",
      url: "https://cdn.example.test/hero.png",
    }

    expect(createMediaUploadResult(file)).toEqual(file)
  })

  it("UT-MEDIA-002 returns video upload result fields", () => {
    const file = {
      name: "demo.mp4",
      type: "video/mp4",
      url: "https://cdn.example.test/demo.mp4",
    }

    expect(createMediaUploadResult(file)).toEqual(file)
  })

  it("UT-MEDIA-003 preserves the MIME type", () => {
    const result = createMediaUploadResult({
      name: "hero.png",
      type: "image/png",
      url: "https://cdn.example.test/hero.png",
    })

    expect(result.type).toBe("image/png")
  })

  it("UT-MEDIA-004 returns the upload URL unchanged", () => {
    const url = "https://cdn.example.test/media/demo.mp4"
    const result = createMediaUploadResult({
      name: "demo.mp4",
      type: "video/mp4",
      url,
    })

    expect(result.url).toBe(url)
  })
})
