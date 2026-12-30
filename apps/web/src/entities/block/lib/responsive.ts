import type { CSSProperties } from "react"
import type { EditorViewport } from "../model/viewport"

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

/**
 * Writes one prop for a viewport: desktop edits the base props, tablet and
 * mobile edit their override bucket in `props.responsive`. Mutates `props`,
 * so call it inside a Craft.js `setProp` callback.
 */
export function setResponsiveProp(
  props: Record<string, unknown>,
  viewport: EditorViewport,
  key: string,
  value: unknown
) {
  if (viewport === "desktop") {
    props[key] = value
    return
  }

  const responsive =
    props.responsive && typeof props.responsive === "object"
      ? { ...(props.responsive as Record<string, unknown>) }
      : {}
  const viewportProps =
    responsive[viewport] && typeof responsive[viewport] === "object"
      ? { ...(responsive[viewport] as Record<string, unknown>) }
      : {}

  viewportProps[key] = value
  responsive[viewport] = viewportProps
  props.responsive = responsive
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

export function getSizeStyles(
  resolved: Record<string, unknown>
): Pick<CSSProperties, "width" | "height" | "minWidth" | "maxWidth"> {
  const marginX = toCssLength(resolved.marginX)

  return {
    // A full-width block with side margins shrinks so it does not overflow.
    width: resolved.fullWidth
      ? marginX
        ? `calc(100% - 2 * ${marginX})`
        : "100%"
      : toCssLength(resolved.width),
    height: toCssLength(resolved.height),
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
    // Inline margins win over each block's default `my-*` spacing class.
    marginInline: toCssLength(resolved.marginX),
    marginBlock: toCssLength(resolved.marginY),
  }
}

/** Padding props shared by text, button and input blocks. */
function getPaddingStyle(resolved: Record<string, unknown>): CSSProperties {
  return {
    paddingInline: toCssLength(resolved.paddingX),
    paddingBlock: toCssLength(resolved.paddingY),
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
    ...getPaddingStyle(resolved),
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
    ...getPaddingStyle(resolved),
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
    marginInline:
      toCssLength(resolved.marginX) ?? (maxWidth ? "auto" : undefined),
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

/**
 * Sections used to be inserted with a `bg-accent/40` tint class. That color
 * lived outside the `backgroundColor` prop, so it showed as an unexplained
 * blue fill the inspector could not display; drop it from saved pages.
 */
export function getCanvasClassName(className: unknown) {
  return String(className ?? "")
    .split(/\s+/)
    .filter((token) => token !== "bg-accent/40")
    .join(" ")
}
