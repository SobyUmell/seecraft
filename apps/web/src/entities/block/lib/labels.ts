import { isLibraryKind, libraryBlocks } from "../model/library"
import type { Messages } from "@/shared/i18n"

export function getViewportLabel(viewport: string, messages: Messages) {
  if (viewport === "desktop") {
    return messages.viewportDesktop
  }

  if (viewport === "tablet") {
    return messages.viewportTablet
  }

  if (viewport === "mobile") {
    return messages.viewportMobile
  }

  return viewport
}

export function getLocalizedNodeLabel(label: string, messages: Messages) {
  if (isLibraryKind(label)) return messages[libraryBlocks[label].title]
  if (label === "Text" || label === "TextBlock") {
    return messages.nodeText
  }

  if (label === "Button" || label === "ButtonBlock") {
    return messages.nodeButton
  }

  if (label === "Input" || label === "InputBlock") {
    return messages.nodeInput
  }

  if (label === "Form" || label === "FormBlock") {
    return messages.nodeForm
  }

  if (label === "Canvas" || label === "div") {
    return messages.nodeCanvas
  }

  if (label === "Image" || label === "ImageBlock") {
    return messages.nodeImage
  }

  if (label === "Video" || label === "VideoBlock") {
    return messages.nodeVideo
  }

  if (label === "Element") {
    return messages.nodeElement
  }

  return label
}

export function getLocalizedNodeKind(kind: string, messages: Messages) {
  if (isLibraryKind(kind)) return messages[libraryBlocks[kind].title]
  if (kind === "text") {
    return messages.nodeKindText
  }

  if (kind === "button") {
    return messages.nodeKindButton
  }

  if (kind === "input") {
    return messages.nodeKindInput
  }

  if (kind === "form") {
    return messages.nodeKindForm
  }

  if (kind === "canvas") {
    return messages.nodeKindCanvas
  }

  if (kind === "image") {
    return messages.nodeKindImage
  }

  if (kind === "video") {
    return messages.nodeKindVideo
  }

  if (kind === "element") {
    return messages.nodeKindElement
  }

  return kind
}
