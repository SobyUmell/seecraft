import { isLibraryKind } from "../model/library"
import type { Node } from "@craftjs/core"

export function getResolvedNodeName(type: unknown) {
  if (!type) {
    return undefined
  }

  if (typeof type === "string") {
    return type
  }

  if (typeof type === "object" && "resolvedName" in type) {
    return typeof type.resolvedName === "string" ? type.resolvedName : undefined
  }

  if (typeof type === "function" && type.name) {
    return type.name
  }

  return undefined
}

export function getNodeLabel(node: Pick<Node, "data"> | undefined) {
  if (!node) {
    return "Element"
  }

  return (
    node.data.displayName || getResolvedNodeName(node.data.type) || "Element"
  )
}

export function getNodeKind(node: Pick<Node, "data"> | undefined) {
  if (isLibraryKind(node?.data.name)) return node.data.name
  const resolvedName = getResolvedNodeName(node?.data.type)

  if (!resolvedName) {
    return "element"
  }

  if (resolvedName === "TextBlock") {
    return "text"
  }

  if (resolvedName === "ButtonBlock") {
    return "button"
  }

  if (resolvedName === "InputBlock") {
    return "input"
  }

  if (resolvedName === "FormBlock") {
    return "form"
  }

  if (
    resolvedName === "CanvasBlock" ||
    resolvedName === "Canvas" ||
    resolvedName === "div"
  ) {
    return "canvas"
  }

  return resolvedName.toLowerCase()
}
