import type { Messages } from "@/shared/i18n"

export const categories = [
  "libraryBasic",
  "libraryLayout",
  "libraryMedia",
  "libraryForms",
  "libraryInteractive",
  "libraryPro",
] as const
export type Category = (typeof categories)[number]
export type Access = "free" | "pro"
export type BlockItem = { title: string; body: string }
export type BlockValue = boolean | number | string | BlockItem[]
export type LibraryProps = {
  text?: string
  href?: string
  symbol?: string
  name?: string
  options?: string
  items?: BlockItem[]
  thickness?: number
  color?: string
  fontSize?: number
  backgroundColor?: string
  fullWidth?: boolean
  height?: number
  responsive?: Record<string, unknown>
}
export const symbols = {
  sparkles: "librarySparkles",
  mail: "libraryMail",
  arrowRight: "libraryArrow",
  userRound: "libraryUser",
  messageSquareText: "libraryMessage",
  link: "insertLink",
} as const

type Setting = "text" | "href" | "symbol" | "name" | "options" | "items"
type Definition = {
  id: string
  title: keyof Messages
  category: Category
  access: Access
  fields: readonly Setting[]
  defaults: (t: Messages) => LibraryProps
}

// Object keys are persisted Craft resolver names. Never derive them from translations.
export const libraryBlocks = {
  DividerBlock: {
    id: "divider",
    title: "insertDivider",
    category: "libraryLayout",
    access: "free",
    fields: [],
    defaults: () => ({ thickness: 1, color: "#cbd5e1", fullWidth: true }),
  },
  SpacerBlock: {
    id: "spacer",
    title: "insertSpacer",
    category: "libraryLayout",
    access: "free",
    fields: [],
    defaults: () => ({ height: 32, fullWidth: true }),
  },
  IconBlock: {
    id: "icon",
    title: "insertIcon",
    category: "libraryBasic",
    access: "free",
    fields: ["symbol"],
    defaults: () => ({ symbol: "sparkles", fontSize: 28, color: "#5465ff" }),
  },
  LinkBlock: {
    id: "link",
    title: "insertLink",
    category: "libraryBasic",
    access: "free",
    fields: ["text", "href"],
    defaults: (t) => ({ text: t.libraryLink, href: "#", color: "#5465ff" }),
  },
  BadgeBlock: {
    id: "badge",
    title: "insertBadge",
    category: "libraryBasic",
    access: "free",
    fields: ["text"],
    defaults: (t) => ({
      text: t.libraryNew,
      color: "#3645c4",
      backgroundColor: "#e9edff",
      fontSize: 13,
    }),
  },
  CheckboxBlock: {
    id: "checkbox",
    title: "insertCheckbox",
    category: "libraryForms",
    access: "free",
    fields: ["text", "name"],
    defaults: (t) => ({ text: t.libraryCheckbox }),
  },
  TextareaBlock: {
    id: "textarea",
    title: "insertTextarea",
    category: "libraryForms",
    access: "free",
    fields: ["text", "name"],
    defaults: (t) => ({ text: t.insertMessagePlaceholder, fullWidth: true }),
  },
  DropdownBlock: {
    id: "dropdown",
    title: "insertDropdown",
    category: "libraryForms",
    access: "free",
    fields: ["text", "name", "options"],
    defaults: (t) => ({
      text: t.libraryChoice,
      options: t.libraryOptionsDefault,
      fullWidth: true,
    }),
  },
  RadioGroupBlock: {
    id: "radio",
    title: "insertRadio",
    category: "libraryForms",
    access: "free",
    fields: ["text", "name", "options"],
    defaults: (t) => ({
      text: t.libraryChoice,
      options: t.libraryOptionsDefault,
    }),
  },
  AccordionBlock: {
    id: "accordion",
    title: "insertAccordion",
    category: "libraryInteractive",
    access: "free",
    fields: ["items"],
    defaults: (t) => ({
      items: [
        { title: t.libraryAccordionTitle, body: t.libraryAccordionBody },
        {
          title: t.libraryAccordionSecondTitle,
          body: t.libraryAccordionSecondBody,
        },
      ],
      fullWidth: true,
    }),
  },
  TabsBlock: {
    id: "tabs",
    title: "insertTabs",
    category: "libraryInteractive",
    access: "free",
    fields: ["items"],
    defaults: (t) => ({
      items: [
        { title: t.libraryTabsTitle, body: t.libraryTabsBody },
        { title: t.libraryTabsSecondTitle, body: t.libraryTabsSecondBody },
      ],
      fullWidth: true,
    }),
  },
  PricingBlock: {
    id: "pricing",
    title: "insertPricing",
    category: "libraryPro",
    access: "pro",
    fields: ["items"],
    defaults: (t) => ({
      items: [
        { title: t.proPlanOne, body: t.proPriceOne },
        { title: t.proPlanTwo, body: t.proPriceTwo },
      ],
      fullWidth: true,
      color: "#11534c",
      backgroundColor: "#e1f4ef",
    }),
  },
  TestimonialsBlock: {
    id: "testimonials",
    title: "insertTestimonials",
    category: "libraryPro",
    access: "pro",
    fields: ["items"],
    defaults: (t) => ({
      items: [{ title: t.proSampleName, body: t.proSampleReview }],
      fullWidth: true,
      color: "#2d3347",
      backgroundColor: "#f2f4fa",
    }),
  },
} as const satisfies Record<string, Definition>

export type LibraryKind = keyof typeof libraryBlocks
export function isLibraryKind(value: string | undefined): value is LibraryKind {
  return !!value && Object.hasOwn(libraryBlocks, value)
}
export function splitOptions(value: string | undefined) {
  return (typeof value === "string" ? value : "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
}
export function readItems(value: unknown): BlockItem[] {
  return Array.isArray(value)
    ? value.filter(
        (item) =>
          item &&
          typeof item.title === "string" &&
          typeof item.body === "string"
      )
    : []
}
export function safeLink(value: string | undefined) {
  const url = typeof value === "string" ? value.trim() : ""
  return /^(https?:\/\/|mailto:|tel:|#|\/(?![/\\]))/i.test(url)
    ? url
    : undefined
}
