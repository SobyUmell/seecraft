import {
  createDefaultPageContent,
  type EditorProjectContent,
  type SerializedTree,
} from "./content"

export const defaultPageContent: SerializedTree = createDefaultPageContent()

export const defaultEditorContent: EditorProjectContent = {
  version: 2,
  page: defaultPageContent,
  logic: {
    events: [],
  },
}

type DefaultContentTexts = {
  heroText: string
  ctaText: string
}

/** Default page content with the starter texts replaced (e.g. localized). */
export function createDefaultEditorContent(
  texts: DefaultContentTexts
): EditorProjectContent {
  const content = structuredClone(defaultEditorContent)
  const textProps = content.page["node-text-1"]?.props
  const buttonProps = content.page["node-button-1"]?.props

  if (textProps) {
    textProps.text = texts.heroText
  }

  if (buttonProps) {
    buttonProps.text = texts.ctaText
  }

  return content
}
