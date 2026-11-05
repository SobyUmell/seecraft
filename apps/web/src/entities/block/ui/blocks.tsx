"use client"

import { useNode } from "@craftjs/core"
import type { CSSProperties, MouseEvent, ReactNode } from "react"
import { useTranslations } from "@/shared/i18n"
import { UploadButton } from "@/shared/ui"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { cn } from "@workspace/ui/lib/utils"
import {
  getButtonBlockStyle,
  getCanvasStyle,
  getInputBlockStyle,
  getMediaBlockStyle,
  getPageCanvasStyle,
  getTextBlockStyle,
  resolveResponsiveProps,
} from "../lib/responsive"
import { useBlockMenu } from "../model/block-menu-context"
import { defaultFontFamily } from "../model/typography"
import { useEditorViewport } from "../model/viewport-context"
import { InlineText, useInlineTextEdit } from "./inline-text"

type TextBlockProps = {
  text: string
  fontSize: number
  color: string
  fontFamily?: string
  fontWeight?: string
  textAlign?: "left" | "center" | "right"
  lineHeight?: string
  letterSpacing?: string
  alignSelf?: string
  width?: number
  minWidth?: number
  maxWidth?: number
  fullWidth?: boolean
  responsive?: Record<string, unknown>
}

type UploadedFile = {
  name?: string
  serverData?: { name?: string; url?: string }
  ufsUrl?: string
  url?: string
}

type MediaBlockProps = {
  src?: string
  alt?: string
  objectFit?: "cover" | "contain" | "fill"
  borderRadius?: number
  alignSelf?: string
  width?: number
  minWidth?: number
  maxWidth?: number
  fullWidth?: boolean
  responsive?: Record<string, unknown>
}

function getUploadedFileUrl(file: UploadedFile | undefined) {
  return file?.url ?? file?.ufsUrl ?? file?.serverData?.url ?? ""
}

function MediaUploadButton({
  endpoint,
  onUploaded,
}: {
  endpoint: "image" | "video"
  onUploaded: (file: { url: string; name: string }) => void
}) {
  return (
    <UploadButton
      endpoint={endpoint}
      onClientUploadComplete={(files) => {
        const file = files[0] as UploadedFile | undefined
        const url = getUploadedFileUrl(file)

        if (url) {
          onUploaded({ url, name: file?.name ?? file?.serverData?.name ?? "" })
        }
      }}
    />
  )
}

function useBlockContextMenu(nodeId: string) {
  const blockMenu = useBlockMenu()

  return (event: MouseEvent<HTMLElement>) => {
    if (!blockMenu || nodeId === "ROOT") {
      return
    }

    event.preventDefault()
    event.stopPropagation()
    blockMenu.openBlockMenu({
      nodeId,
      x: event.clientX,
      y: event.clientY,
    })
  }
}

export function TextBlock(props: TextBlockProps) {
  const t = useTranslations()
  const {
    id,
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({ selected: node.events.selected }))
  const viewport = useEditorViewport()
  const handleContextMenu = useBlockContextMenu(id)
  const inlineEdit = useInlineTextEdit()
  const resolved = resolveResponsiveProps(
    props as unknown as Record<string, unknown>,
    viewport
  )

  return (
    <p
      ref={(ref) => {
        if (ref) {
          connect(drag(ref))
        }
      }}
      onDoubleClick={inlineEdit.startEditing}
      style={getTextBlockStyle(
        props as unknown as Record<string, unknown>,
        viewport
      )}
      onContextMenu={handleContextMenu}
      className={cn(
        "my-2 rounded-xl px-1 py-1 leading-tight transition-all hover:ring-1 hover:ring-border/80",
        selected ? "shadow-sm ring-2 ring-ring/70" : ""
      )}
    >
      <InlineText
        value={String(resolved.text ?? props.text ?? t.rendererDefaultText)}
        isEditing={inlineEdit.isEditing}
        caretPoint={inlineEdit.caretPoint}
        boundary={inlineEdit.blockDom}
        onCommit={inlineEdit.commit}
        onCancel={inlineEdit.cancel}
      />
    </p>
  )
}

TextBlock.craft = {
  displayName: "Text",
  props: {
    text: "Text",
    fontSize: 20,
    color: "var(--foreground)",
    fontFamily: defaultFontFamily,
    fontWeight: "400",
    textAlign: "left",
  },
}

type ButtonBlockProps = {
  text: string
  variant: "default" | "outline" | "secondary" | "raised"
  backgroundColor?: string
  textColor?: string
  fontSize?: number
  fontFamily?: string
  fontWeight?: string
  borderRadius?: number
  paddingX?: number
  paddingY?: number
  alignSelf?: string
  width?: number
  minWidth?: number
  maxWidth?: number
  fullWidth?: boolean
  responsive?: Record<string, unknown>
}

export function ButtonBlock(props: ButtonBlockProps) {
  const t = useTranslations()
  const {
    id,
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({ selected: node.events.selected }))
  const viewport = useEditorViewport()
  const handleContextMenu = useBlockContextMenu(id)
  const inlineEdit = useInlineTextEdit()
  const resolved = resolveResponsiveProps(
    props as unknown as Record<string, unknown>,
    viewport
  )

  return (
    <Button
      ref={(ref) => {
        if (ref) {
          connect(drag(ref))
        }
      }}
      onDoubleClick={inlineEdit.startEditing}
      variant={
        (resolved.variant as ButtonBlockProps["variant"]) ?? props.variant
      }
      className={cn(
        "my-4 transition-all hover:ring-1 hover:ring-border/80",
        selected ? "shadow-sm ring-2 ring-ring/70" : ""
      )}
      style={getButtonBlockStyle(
        props as unknown as Record<string, unknown>,
        viewport
      )}
      onContextMenu={handleContextMenu}
    >
      <InlineText
        value={String(resolved.text ?? props.text ?? t.rendererDefaultButton)}
        isEditing={inlineEdit.isEditing}
        caretPoint={inlineEdit.caretPoint}
        boundary={inlineEdit.blockDom}
        onCommit={inlineEdit.commit}
        onCancel={inlineEdit.cancel}
      />
    </Button>
  )
}

ButtonBlock.craft = {
  displayName: "Button",
  props: {
    text: "Button",
    variant: "default",
    fontFamily: defaultFontFamily,
    fontWeight: "500",
    paddingX: 14,
    paddingY: 10,
  },
}

type CanvasProps = {
  className?: string
  children?: ReactNode
  backgroundColor?: string
  borderColor?: string
  textColor?: string
  borderRadius?: number
  padding?: number
  paddingX?: number
  paddingY?: number
  alignSelf?: string
  alignItems?: string
  direction?: "row" | "column"
  gap?: number
  width?: number
  minWidth?: number
  maxWidth?: number
  minHeight?: number
  fullWidth?: boolean
  responsive?: Record<string, unknown>
}

export function Canvas(props: CanvasProps) {
  const {
    id,
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({ selected: node.events.selected }))
  const viewport = useEditorViewport()
  const handleContextMenu = useBlockContextMenu(id)
  const resolved = resolveResponsiveProps(
    props as unknown as Record<string, unknown>,
    viewport
  )

  return (
    <div
      ref={(ref) => {
        if (ref) {
          connect(drag(ref))
        }
      }}
      className={cn(
        id === "ROOT"
          ? "min-h-[360px] border transition-all hover:border-border"
          : "min-h-[360px] rounded-3xl border transition-all hover:border-border",
        String(resolved.className ?? props.className ?? ""),
        selected ? "shadow-sm ring-2 ring-ring/70" : ""
      )}
      style={(id === "ROOT" ? getPageCanvasStyle : getCanvasStyle)(
        props as unknown as Record<string, unknown>,
        viewport
      )}
      onContextMenu={handleContextMenu}
    >
      {props.children}
    </div>
  )
}

Canvas.craft = {
  displayName: "Canvas",
}

export function FormBlock(props: CanvasProps) {
  const {
    id,
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({ selected: node.events.selected }))
  const viewport = useEditorViewport()
  const handleContextMenu = useBlockContextMenu(id)
  const resolved = resolveResponsiveProps(
    props as unknown as Record<string, unknown>,
    viewport
  )

  return (
    <form
      ref={(ref) => {
        if (ref) {
          connect(drag(ref))
        }
      }}
      className={cn(
        "min-h-[220px] rounded-3xl border transition-all hover:border-border",
        String(resolved.className ?? props.className ?? ""),
        selected ? "shadow-sm ring-2 ring-ring/70" : ""
      )}
      style={getCanvasStyle(
        props as unknown as Record<string, unknown>,
        viewport
      )}
      onSubmit={(event) => event.preventDefault()}
      onContextMenu={handleContextMenu}
    >
      {props.children}
    </form>
  )
}

FormBlock.craft = {
  displayName: "Form",
}

type InputBlockProps = {
  placeholder: string
  name?: string
  backgroundColor?: string
  borderColor?: string
  textColor?: string
  fontSize?: number
  fontFamily?: string
  fontWeight?: string
  lineHeight?: string
  letterSpacing?: string
  borderRadius?: number
  alignSelf?: string
  width?: number
  minWidth?: number
  maxWidth?: number
  fullWidth?: boolean
  responsive?: Record<string, unknown>
}

export function InputBlock(props: InputBlockProps) {
  const t = useTranslations()
  const {
    id,
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({ selected: node.events.selected }))
  const viewport = useEditorViewport()
  const handleContextMenu = useBlockContextMenu(id)
  const resolved = resolveResponsiveProps(
    props as unknown as Record<string, unknown>,
    viewport
  )

  const { alignSelf, width, height, minWidth, maxWidth, ...inputStyle } =
    getInputBlockStyle(props as unknown as Record<string, unknown>, viewport)

  // The draggable node is a wrapper, not the <input>: browsers always clip
  // an input's overflow, which makes Craft treat it as out of flow and draw
  // a vertical drop line beside it. The wrapper carries the layout.
  return (
    <div
      ref={(ref) => {
        if (ref) {
          connect(drag(ref))
        }
      }}
      className={cn(
        "my-3 transition-all hover:ring-1 hover:ring-border/80",
        selected ? "shadow-sm ring-2 ring-ring/70" : ""
      )}
      style={{
        alignSelf,
        width,
        height,
        minWidth,
        maxWidth,
        borderRadius: inputStyle.borderRadius,
      }}
      onContextMenu={handleContextMenu}
    >
      <Input
        placeholder={String(
          resolved.placeholder ?? props.placeholder ?? t.rendererDefaultInput
        )}
        className={cn("w-full", height !== undefined ? "h-full" : "")}
        style={inputStyle}
      />
    </div>
  )
}

InputBlock.craft = {
  displayName: "Input",
  props: {
    placeholder: "Email",
    borderRadius: 10,
  },
}

export function ImageBlock(props: MediaBlockProps) {
  const t = useTranslations()
  const {
    id,
    actions: { setProp },
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({ selected: node.events.selected }))
  const viewport = useEditorViewport()
  const handleContextMenu = useBlockContextMenu(id)
  const resolved = resolveResponsiveProps(
    props as unknown as Record<string, unknown>,
    viewport
  )
  const src = String(resolved.src ?? props.src ?? "")
  const setImage = ({ url, name }: { url: string; name: string }) =>
    setProp((currentProps: MediaBlockProps) => {
      currentProps.src = url
      currentProps.alt = name
    })

  return (
    <div
      ref={(ref) => {
        if (ref) {
          connect(drag(ref))
        }
      }}
      onContextMenu={handleContextMenu}
      className={cn(
        // No overflow clipping here: Craft treats a clipped block as out of
        // flow and draws a vertical drop line beside it instead of a
        // horizontal one. The inner box clips the rounded corners instead.
        "my-4 rounded-2xl transition-all hover:ring-1 hover:ring-border/80",
        selected ? "shadow-sm ring-2 ring-ring/70" : ""
      )}
      style={getMediaBlockStyle(
        props as unknown as Record<string, unknown>,
        viewport
      )}
    >
      <div className="relative h-full overflow-hidden rounded-[inherit]">
        {src ? (
          <img
            src={src}
            alt={String(resolved.alt ?? props.alt ?? t.uploadedImageAlt)}
            // h-full is auto while the box has no height, so the natural aspect
            // ratio is kept; once a height is set (or previewed mid-resize) the
            // media fills the box immediately.
            className="block h-full w-full"
            style={{
              objectFit: String(
                resolved.objectFit ?? "cover"
              ) as CSSProperties["objectFit"],
            }}
          />
        ) : (
          <div className="grid h-full min-h-48 place-items-center gap-3 bg-muted p-6 text-center text-sm text-muted-foreground">
            <div>{t.uploadImage}</div>
            {selected ? (
              <MediaUploadButton endpoint="image" onUploaded={setImage} />
            ) : null}
          </div>
        )}
        {src && selected ? (
          <div className="absolute inset-x-0 bottom-0 border-t border-border bg-background/90 p-3 backdrop-blur">
            <MediaUploadButton endpoint="image" onUploaded={setImage} />
          </div>
        ) : null}
      </div>
    </div>
  )
}

ImageBlock.craft = {
  displayName: "Image",
  props: {
    src: "",
    alt: "",
    objectFit: "cover",
    borderRadius: 18,
    fullWidth: true,
  },
}

export function VideoBlock(props: MediaBlockProps) {
  const t = useTranslations()
  const {
    id,
    actions: { setProp },
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({ selected: node.events.selected }))
  const viewport = useEditorViewport()
  const handleContextMenu = useBlockContextMenu(id)
  const resolved = resolveResponsiveProps(
    props as unknown as Record<string, unknown>,
    viewport
  )
  const src = String(resolved.src ?? props.src ?? "")
  const setVideo = ({ url }: { url: string }) =>
    setProp((currentProps: MediaBlockProps) => {
      currentProps.src = url
    })

  return (
    <div
      ref={(ref) => {
        if (ref) {
          connect(drag(ref))
        }
      }}
      onContextMenu={handleContextMenu}
      className={cn(
        // No overflow clipping here: Craft treats a clipped block as out of
        // flow and draws a vertical drop line beside it instead of a
        // horizontal one. The inner box clips the rounded corners instead.
        "my-4 rounded-2xl transition-all hover:ring-1 hover:ring-border/80",
        selected ? "shadow-sm ring-2 ring-ring/70" : ""
      )}
      style={getMediaBlockStyle(
        props as unknown as Record<string, unknown>,
        viewport
      )}
    >
      <div className="relative h-full overflow-hidden rounded-[inherit]">
        {src ? (
          <video
            src={src}
            controls
            // Black fills the bars left by `contain`, like a regular player.
            // Until the block is selected the player ignores the pointer, so
            // the first click selects the block instead of playing/pausing.
            className={cn(
              "block h-full w-full bg-black",
              selected ? "" : "pointer-events-none"
            )}
            style={{
              objectFit: String(
                resolved.objectFit ?? "contain"
              ) as CSSProperties["objectFit"],
            }}
          />
        ) : (
          <div className="grid h-full min-h-48 place-items-center gap-3 bg-muted p-6 text-center text-sm text-muted-foreground">
            <div>{t.uploadVideo}</div>
            {selected ? (
              <MediaUploadButton endpoint="video" onUploaded={setVideo} />
            ) : null}
          </div>
        )}
        {src && selected ? (
          <div className="absolute inset-x-0 bottom-0 border-t border-border bg-background/90 p-3 backdrop-blur">
            <MediaUploadButton endpoint="video" onUploaded={setVideo} />
          </div>
        ) : null}
      </div>
    </div>
  )
}

VideoBlock.craft = {
  displayName: "Video",
  props: {
    src: "",
    objectFit: "contain",
    borderRadius: 18,
    fullWidth: true,
  },
}

/** Craft.js resolver: every block that may appear in a serialized page. */
export const blockResolver = {
  // Registered as "CanvasBlock", not "Canvas": Craft.js hard-maps the resolved
  // name "Canvas" to its own deprecated built-in <Canvas> on deserialize, so a
  // user component under that key can never be loaded back.
  CanvasBlock: Canvas,
  TextBlock,
  ButtonBlock,
  InputBlock,
  FormBlock,
  ImageBlock,
  VideoBlock,
}
