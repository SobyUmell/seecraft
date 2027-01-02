import { libraryBlocks } from "../../block/model/library"
import type { Messages } from "@/shared/i18n"
import type {
  EditorProjectContent,
  SerializedTree,
  SerializedNode,
} from "./content"

// A saved branch uses ROOT just like a page. Only references inside the
// branch travel with it. Never update the editor's live tree in place.
function copyBranch(
  content: EditorProjectContent,
  source: string,
  fresh: boolean
) {
  const ids = new Map<string, string>()
  const page: SerializedTree = {}
  function copy(id: string, parent?: string): string {
    const original = content.page[id]
    if (!original || ids.has(id)) throw new Error("Invalid template tree")
    const next = fresh ? crypto.randomUUID() : parent ? id : "ROOT"
    ids.set(id, next)
    const node = structuredClone(original)
    page[next] = node
    if (parent) node.parent = parent
    else delete node.parent
    node.nodes = (original.nodes ?? []).map((child) => copy(child, next))
    node.linkedNodes = Object.fromEntries(
      Object.entries(original.linkedNodes ?? {}).map(([slot, child]) => [
        slot,
        copy(child, next),
      ])
    )
    return next
  }
  const rootId = copy(source, fresh ? "ROOT" : undefined)
  const events = content.logic.events.flatMap((event) => {
    const sourceNodeId = ids.get(event.sourceNodeId)
    return sourceNodeId
      ? [
          {
            ...structuredClone(event),
            sourceNodeId,
            id: fresh ? crypto.randomUUID() : event.id,
          },
        ]
      : []
  })
  return { page, rootId, events }
}
export function snapshot(
  content: EditorProjectContent,
  source: string
): EditorProjectContent {
  const { page, events } = copyBranch(content, source, false)
  return { version: 2, page, logic: { events } }
}
export function instantiateSection(content: EditorProjectContent) {
  return copyBranch(content, "ROOT", true)
}

type Part = { kind: string; props: Record<string, unknown>; children?: Part[] }
function documentFrom(root: Part): EditorProjectContent {
  const page: SerializedTree = {}
  let index = 0
  function add(part: Part, parent?: string) {
    const id = parent ? "block-" + ++index : "ROOT"
    const node: SerializedNode = {
      type: { resolvedName: part.kind },
      props: structuredClone(part.props),
      isCanvas: !!part.children,
      displayName: part.kind.replace(/Block$/, ""),
      custom: {},
      hidden: false,
      nodes: [],
      linkedNodes: {},
    }
    if (parent) node.parent = parent
    page[id] = node
    node.nodes = part.children?.map((child) => add(child, id)) ?? []
    return id
  }
  add(root)
  return { version: 2, page, logic: { events: [] } }
}

export function starterLibrary(t: Messages) {
  function text(value: string, size: number, color: string): Part {
    return {
      kind: "TextBlock",
      props: {
        text: value,
        color,
        fontSize: size,
        fontWeight: size >= 26 ? "700" : "400",
        lineHeight: "1.2",
        responsive: { mobile: { fontSize: Math.min(size, 30) } },
      },
    }
  }
  function section(bg: string, children: Part[], kind = "CanvasBlock"): Part {
    return {
      kind,
      props: {
        backgroundColor: bg,
        borderRadius: 20,
        padding: 40,
        minHeight: 100,
        fullWidth: true,
        gap: 8,
        responsive: { mobile: { padding: 20 } },
      },
      children,
    }
  }
  function hero(
    label: string,
    heading: string,
    copy: string,
    bg: string,
    ink: string
  ) {
    return section(bg, [
      {
        kind: "BadgeBlock",
        props: { text: label, backgroundColor: ink, color: bg, fontSize: 13 },
      },
      text(heading, 52, ink),
      text(copy, 19, ink),
    ])
  }
  const studio = hero(
    t.templateStudio,
    t.studioHeading,
    t.studioCopy,
    "#191b46",
    "#ebefff"
  )
  const workshop = hero(
    t.templateWorkshop,
    t.workshopHeading,
    t.workshopCopy,
    "#fae3d4",
    "#702d1c"
  )
  const service = hero(
    t.templateService,
    t.serviceHeading,
    t.serviceCopy,
    "#dff2d9",
    "#174935"
  )
  const highlights = section("#f1f3ff", [
    text(t.templateHighlights, 30, "#1b214c"),
    text(t.templateDetail, 18, "#374277"),
    { kind: "DividerBlock", props: { color: "#b9c3e8", fullWidth: true } },
    text(t.templateDetailTwo, 18, "#374277"),
  ])
  const faq = section("#f7f8fb", [
    text(t.templateFAQ, 30, "#1b214c"),
    {
      kind: "AccordionBlock",
      props: {
        items: [{ title: t.templateQuestion, body: t.templateAnswer }],
        fullWidth: true,
      },
    },
  ])
  const contact = section(
    "#f1f5ff",
    [
      text(t.templateContactTitle, 32, "#171c41"),
      text(t.templateContactCopy, 18, "#444c70"),
      {
        kind: "InputBlock",
        props: {
          name: "email",
          placeholder: t.insertEmailPlaceholder,
          fullWidth: true,
        },
      },
      {
        kind: "TextareaBlock",
        props: {
          name: "message",
          text: t.insertMessagePlaceholder,
          fullWidth: true,
        },
      },
      {
        kind: "ButtonBlock",
        props: { text: t.insertSendFeedback, variant: "default" },
      },
    ],
    "FormBlock"
  )
  const pricing = section("#f8fcfb", [
    text(t.proPricing, 32, "#103f3b"),
    { kind: "PricingBlock", props: libraryBlocks.PricingBlock.defaults(t) },
  ])
  const reviews = section("#ffffff", [
    text(t.proReviews, 32, "#2d3347"),
    {
      kind: "TestimonialsBlock",
      props: libraryBlocks.TestimonialsBlock.defaults(t),
    },
  ])
  function entry(title: string, part: Part) {
    return { title, content: documentFrom(part) }
  }
  function page(title: string, ...children: Part[]) {
    return entry(title, {
      kind: "CanvasBlock",
      props: { gap: 18, padding: 24, responsive: { mobile: { padding: 12 } } },
      children,
    })
  }
  return {
    proSections: [entry(t.proPricing, pricing), entry(t.proReviews, reviews)],
    proPages: [
      page(
        t.proServices,
        hero(
          t.proServices,
          t.proServicesTitle,
          t.proServicesCopy,
          "#103f3b",
          "#ecfff9"
        ),
        pricing,
        reviews,
        contact
      ),
    ],
    sections: [
      entry(t.templateHero, studio),
      entry(t.templateWorkshopHero, workshop),
      entry(t.templateServiceHero, service),
      entry(t.templateHighlights, highlights),
      entry(t.templateFAQ, faq),
      entry(t.templateContact, contact),
    ],
    pages: [
      page(t.templateStudio, studio, highlights, contact),
      page(t.templateWorkshop, workshop, faq, contact),
      page(t.templateService, service, highlights, faq, contact),
    ],
  }
}

export function createWorkspaceDraft(
  section?: EditorProjectContent
): EditorProjectContent {
  const draft = documentFrom({
    kind: "CanvasBlock",
    props: { padding: 24 },
    children: [],
  })
  if (section) {
    const { page, events, rootId } = instantiateSection(section)
    draft.page.ROOT!.nodes = [rootId]
    Object.assign(draft.page, page)
    draft.logic.events = events
  }
  return draft
}
