"use client"

import { useNode } from "@craftjs/core"
import type { CSSProperties, MouseEvent, ReactNode } from "react"
import { useTranslations } from "@/src/shared/i18n/i18n-provider"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { cn } from "@workspace/ui/lib/utils"
import { UploadButton } from "@/src/shared/lib/uploadthing"
import {
  getButtonBlockStyle,
  getCanvasStyle,
  getPageCanvasStyle,
  getInputBlockStyle,
  getMediaBlockStyle,
  getTextBlockStyle,
  resolveResponsiveProps,
} from "./editor-responsive"
import { useEditorViewport } from "./editor-viewport-context"
import { useEditorNodeCommand } from "./editor-node-command-context"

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

function useNodeContextMenu(nodeId: string) {
  const nodeCommand = useEditorNodeCommand()

  return (event: MouseEvent<HTMLElement>) => {
    if (!nodeCommand || nodeId === "ROOT") {
      return
    }

    event.preventDefault()
    event.stopPropagation()
    nodeCommand.openNodeCommand({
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
  const handleContextMenu = useNodeContextMenu(id)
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
      {String(resolved.text ?? props.text ?? t.rendererDefaultText)}
    </p>
  )
}

TextBlock.craft = {
  displayName: "Text",
  props: {
    text: "Text",
    fontSize: 20,
    color: "var(--foreground)",
    fontFamily: "Inter, sans-serif",
    fontWeight: "400",
    textAlign: "left",
  },
}

type ButtonBlockProps = {
  text: string
  variant: "default" | "outline" | "secondary"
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
  const handleContextMenu = useNodeContextMenu(id)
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
      {String(resolved.text ?? props.text ?? t.rendererDefaultButton)}
    </Button>
  )
}

ButtonBlock.craft = {
  displayName: "Button",
  props: {
    text: "Button",
    variant: "default",
    fontFamily: "Inter, sans-serif",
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
  const handleContextMenu = useNodeContextMenu(id)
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
  const handleContextMenu = useNodeContextMenu(id)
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
  const handleContextMenu = useNodeContextMenu(id)
  const resolved = resolveResponsiveProps(
    props as unknown as Record<string, unknown>,
    viewport
  )

  return (
    <Input
      ref={(ref) => {
        if (ref) {
          connect(drag(ref))
        }
      }}
      placeholder={String(
        resolved.placeholder ?? props.placeholder ?? t.rendererDefaultInput
      )}
      className={cn(
        resolved.fullWidth ? "w-full" : "w-auto",
        "my-3 transition-all hover:ring-1 hover:ring-border/80",
        selected ? "shadow-sm ring-2 ring-ring/70" : ""
      )}
      style={getInputBlockStyle(
        props as unknown as Record<string, unknown>,
        viewport
      )}
      onContextMenu={handleContextMenu}
    />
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
  const handleContextMenu = useNodeContextMenu(id)
  const resolved = resolveResponsiveProps(
    props as unknown as Record<string, unknown>,
    viewport
  )
  const src = String(resolved.src ?? props.src ?? "")

  return (
    <div
      ref={(ref) => {
        if (ref) {
          connect(drag(ref))
        }
      }}
      onContextMenu={handleContextMenu}
      className={cn(
        "my-4 overflow-hidden rounded-2xl transition-all hover:ring-1 hover:ring-border/80",
        selected ? "shadow-sm ring-2 ring-ring/70" : ""
      )}
      style={getMediaBlockStyle(
        props as unknown as Record<string, unknown>,
        viewport
      )}
    >
      {src ? (
        <img
          src={src}
          alt={String(resolved.alt ?? props.alt ?? t.uploadedImageAlt)}
          className="block h-auto w-full"
          style={{
            objectFit: String(
              resolved.objectFit ?? "cover"
            ) as CSSProperties["objectFit"],
          }}
        />
      ) : (
        <div className="grid min-h-48 place-items-center gap-3 bg-muted p-6 text-center text-sm text-muted-foreground">
          <div>{t.uploadImage}</div>
          {selected ? (
            <UploadButton
              endpoint="image"
              onClientUploadComplete={(files) => {
                const file = files[0] as UploadedFile | undefined
                const url = getUploadedFileUrl(file)

                if (!url) {
                  return
                }

                setProp((currentProps: MediaBlockProps) => {
                  currentProps.src = url
                  currentProps.alt = file?.name ?? file?.serverData?.name ?? ""
                })
              }}
            />
          ) : null}
        </div>
      )}
      {src && selected ? (
        <div className="border-t border-border bg-background p-3">
          <UploadButton
            endpoint="image"
            onClientUploadComplete={(files) => {
              const file = files[0] as UploadedFile | undefined
              const url = getUploadedFileUrl(file)

              if (!url) {
                return
              }

              setProp((currentProps: MediaBlockProps) => {
                currentProps.src = url
                currentProps.alt = file?.name ?? file?.serverData?.name ?? ""
              })
            }}
          />
        </div>
      ) : null}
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
  const handleContextMenu = useNodeContextMenu(id)
  const resolved = resolveResponsiveProps(
    props as unknown as Record<string, unknown>,
    viewport
  )
  const src = String(resolved.src ?? props.src ?? "")

  return (
    <div
      ref={(ref) => {
        if (ref) {
          connect(drag(ref))
        }
      }}
      onContextMenu={handleContextMenu}
      className={cn(
        "my-4 overflow-hidden rounded-2xl transition-all hover:ring-1 hover:ring-border/80",
        selected ? "shadow-sm ring-2 ring-ring/70" : ""
      )}
      style={getMediaBlockStyle(
        props as unknown as Record<string, unknown>,
        viewport
      )}
    >
      {src ? (
        <video
          src={src}
          controls
          className="block w-full"
          style={{
            objectFit: String(
              resolved.objectFit ?? "cover"
            ) as CSSProperties["objectFit"],
          }}
        />
      ) : (
        <div className="grid min-h-48 place-items-center gap-3 bg-muted p-6 text-center text-sm text-muted-foreground">
          <div>{t.uploadVideo}</div>
          {selected ? (
            <UploadButton
              endpoint="video"
              onClientUploadComplete={(files) => {
                const file = files[0] as UploadedFile | undefined
                const url = getUploadedFileUrl(file)

                if (!url) {
                  return
                }

                setProp((currentProps: MediaBlockProps) => {
                  currentProps.src = url
                })
              }}
            />
          ) : null}
        </div>
      )}
      {src && selected ? (
        <div className="border-t border-border bg-background p-3">
          <UploadButton
            endpoint="video"
            onClientUploadComplete={(files) => {
              const file = files[0] as UploadedFile | undefined
              const url = getUploadedFileUrl(file)

              if (!url) {
                return
              }

              setProp((currentProps: MediaBlockProps) => {
                currentProps.src = url
              })
            }}
          />
        </div>
      ) : null}
    </div>
  )
}

VideoBlock.craft = {
  displayName: "Video",
  props: {
    src: "",
    objectFit: "cover",
    borderRadius: 18,
    fullWidth: true,
  },
}
