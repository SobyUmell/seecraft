import type { CSSProperties } from "react"

export type EditorViewport = "desktop" | "tablet" | "mobile"

export const defaultEditorCanvasWidth = 1180
export const minEditorCanvasWidth = 320
export const maxEditorCanvasWidth = 1920

export const editorViewportOptions: Array<{
  value: EditorViewport
  label: string
  width: number | null
}> = [
  { value: "desktop", label: "Desktop", width: null },
  { value: "tablet", label: "Tablet", width: 768 },
  { value: "mobile", label: "Mobile", width: 390 },
]

type ResponsiveOverrides = Partial<
  Record<Exclude<EditorViewport, "desktop">, Record<string, unknown>>
>

function getResponsiveOverrides(props: Record<string, unknown> | undefined) {
  const responsive = props?.responsive
  if (!responsive || typeof responsive !== "object") {
    return {}
  }

  return responsive as ResponsiveOverrides
}

export function resolveResponsiveProps(
  props: Record<string, unknown> | undefined,
  viewport: EditorViewport
) {
  if (!props) {
    return {}
  }

  const baseProps = { ...props }
  delete baseProps.responsive
  const responsive = getResponsiveOverrides(props)
  const resolved = { ...baseProps }

  if (viewport === "tablet" || viewport === "mobile") {
    Object.assign(resolved, responsive.tablet ?? {})
  }

  if (viewport === "mobile") {
    Object.assign(resolved, responsive.mobile ?? {})
  }

  return resolved
}

export function resolveViewportFromWidth(width: number): EditorViewport {
  if (width < 640) {
    return "mobile"
  }

  if (width < 1024) {
    return "tablet"
  }

  return "desktop"
}

export function getViewportPresetWidth(viewport: EditorViewport) {
  if (viewport === "tablet") {
    return 768
  }

  if (viewport === "mobile") {
    return 390
  }

  return defaultEditorCanvasWidth
}

export function clampCanvasWidth(width: number) {
  return Math.min(
    maxEditorCanvasWidth,
    Math.max(minEditorCanvasWidth, Math.round(width))
  )
}

export function getViewportCanvasWidth(viewport: EditorViewport) {
  return editorViewportOptions.find((option) => option.value === viewport)
    ?.width
}

export const fontFamilyOptions = [
  { value: "Inter, sans-serif", label: "Inter" },
  { value: "Georgia, serif", label: "Georgia" },
  { value: '"Courier New", monospace', label: "Courier New" },
  { value: '"Trebuchet MS", sans-serif', label: "Trebuchet MS" },
]

function toCssLength(value: unknown) {
  if (value === undefined || value === null || value === "") {
    return undefined
  }

  if (typeof value === "number") {
    return `${value}px`
  }

  const trimmedValue = String(value).trim()
  if (!trimmedValue) {
    return undefined
  }

  if (/^\d+(\.\d+)?$/.test(trimmedValue)) {
    return `${trimmedValue}px`
  }

  return trimmedValue
}

function toNumber(value: unknown) {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value
  }

  if (typeof value === "string" && value.trim()) {
    const parsedValue = Number(value)
    return Number.isFinite(parsedValue) ? parsedValue : undefined
  }

  return undefined
}

function toStringValue(value: unknown) {
  if (typeof value !== "string") {
    return undefined
  }

  return value.trim() ? value : undefined
}

function getSizeStyles(resolved: Record<string, unknown>): Pick<
  CSSProperties,
  "width" | "minWidth" | "maxWidth"
> {
  return {
    width: resolved.fullWidth ? "100%" : toCssLength(resolved.width),
    minWidth: toCssLength(resolved.minWidth),
    maxWidth: toCssLength(resolved.maxWidth),
  }
}

function toAlignSelf(value: unknown): CSSProperties["alignSelf"] {
  if (
    value === "auto" ||
    value === "flex-start" ||
    value === "center" ||
    value === "flex-end" ||
    value === "stretch"
  ) {
    return value
  }

  return undefined
}

function toAlignItems(value: unknown): CSSProperties["alignItems"] {
  if (
    value === "flex-start" ||
    value === "center" ||
    value === "flex-end" ||
    value === "stretch"
  ) {
    return value
  }

  return undefined
}

function toFlexDirection(value: unknown): CSSProperties["flexDirection"] {
  if (value === "row" || value === "column") {
    return value
  }

  return undefined
}

export function getBlockWrapperStyle(
  props: Record<string, unknown> | undefined,
  viewport: EditorViewport
): CSSProperties {
  const resolved = resolveResponsiveProps(props, viewport)

  return {
    alignSelf: toAlignSelf(resolved.alignSelf),
  }
}

export function getTextBlockStyle(
  props: Record<string, unknown> | undefined,
  viewport: EditorViewport
): CSSProperties {
  const resolved = resolveResponsiveProps(props, viewport)

  return {
    ...getBlockWrapperStyle(props, viewport),
    ...getSizeStyles(resolved),
    fontSize: toCssLength(resolved.fontSize) ?? "20px",
    color: toStringValue(resolved.color),
    fontFamily: toStringValue(resolved.fontFamily),
    fontWeight: toStringValue(resolved.fontWeight),
    textAlign: resolved.textAlign as CSSProperties["textAlign"],
    lineHeight: toStringValue(resolved.lineHeight),
    letterSpacing: toStringValue(resolved.letterSpacing),
  }
}

export function getButtonBlockStyle(
  props: Record<string, unknown> | undefined,
  viewport: EditorViewport
): CSSProperties {
  const resolved = resolveResponsiveProps(props, viewport)

  return {
    ...getBlockWrapperStyle(props, viewport),
    ...getSizeStyles(resolved),
    backgroundColor: toStringValue(resolved.backgroundColor),
    color: toStringValue(resolved.textColor),
    fontSize: toCssLength(resolved.fontSize),
    fontFamily: toStringValue(resolved.fontFamily),
    fontWeight: toStringValue(resolved.fontWeight),
    borderRadius: toCssLength(resolved.borderRadius),
    paddingInline: toCssLength(resolved.paddingX),
    paddingBlock: toCssLength(resolved.paddingY),
  }
}

export function getInputBlockStyle(
  props: Record<string, unknown> | undefined,
  viewport: EditorViewport
): CSSProperties {
  const resolved = resolveResponsiveProps(props, viewport)

  return {
    ...getBlockWrapperStyle(props, viewport),
    ...getSizeStyles(resolved),
    backgroundColor: toStringValue(resolved.backgroundColor),
    color: toStringValue(resolved.textColor),
    borderColor: toStringValue(resolved.borderColor),
    fontSize: toCssLength(resolved.fontSize),
    fontFamily: toStringValue(resolved.fontFamily),
    fontWeight: toStringValue(resolved.fontWeight),
    lineHeight: toStringValue(resolved.lineHeight),
    letterSpacing: toStringValue(resolved.letterSpacing),
    borderRadius: toCssLength(resolved.borderRadius),
  }
}

export function getMediaBlockStyle(
  props: Record<string, unknown> | undefined,
  viewport: EditorViewport
): CSSProperties {
  const resolved = resolveResponsiveProps(props, viewport)

  return {
    ...getBlockWrapperStyle(props, viewport),
    ...getSizeStyles(resolved),
    borderRadius: toCssLength(resolved.borderRadius),
    objectFit:
      resolved.objectFit === "contain" || resolved.objectFit === "fill"
        ? resolved.objectFit
        : "cover",
  }
}

export function getCanvasStyle(
  props: Record<string, unknown> | undefined,
  viewport: EditorViewport
): CSSProperties {
  const resolved = resolveResponsiveProps(props, viewport)
  const maxWidth = toCssLength(resolved.maxWidth)
  const minHeight = toCssLength(resolved.minHeight)
  const padding = toCssLength(resolved.padding)
  const paddingX = toCssLength(resolved.paddingX)
  const paddingY = toCssLength(resolved.paddingY)

  return {
    ...getBlockWrapperStyle(props, viewport),
    ...getSizeStyles(resolved),
    backgroundColor: toStringValue(resolved.backgroundColor),
    borderColor: toStringValue(resolved.borderColor),
    color: toStringValue(resolved.textColor),
    borderRadius: toCssLength(resolved.borderRadius),
    padding,
    paddingInline: paddingX,
    paddingBlock: paddingY,
    display: "flex",
    flexDirection: toFlexDirection(resolved.direction) ?? "column",
    alignItems: toAlignItems(resolved.alignItems),
    gap: toCssLength(resolved.gap),
    minHeight,
    marginInline: maxWidth ? "auto" : undefined,
  }
}

export function getPageCanvasStyle(
  props: Record<string, unknown> | undefined,
  viewport: EditorViewport
): CSSProperties {
  const style = getCanvasStyle(props, viewport)

  return {
    ...style,
    width: "100%",
    minWidth: undefined,
    maxWidth: undefined,
    minHeight: "100vh",
    borderRadius: undefined,
    marginInline: undefined,
  }
}

export function getNumericValue(
  props: Record<string, unknown> | undefined,
  key: string,
  viewport: EditorViewport
) {
  const resolved = resolveResponsiveProps(props, viewport)
  return toNumber(resolved[key])
}

export function getStringValue(
  props: Record<string, unknown> | undefined,
  key: string,
  viewport: EditorViewport
) {
  const resolved = resolveResponsiveProps(props, viewport)
  const value = resolved[key]
  return typeof value === "string" ? value : ""
}

export function getBooleanValue(
  props: Record<string, unknown> | undefined,
  key: string,
  viewport: EditorViewport
) {
  const resolved = resolveResponsiveProps(props, viewport)
  return Boolean(resolved[key])
}
