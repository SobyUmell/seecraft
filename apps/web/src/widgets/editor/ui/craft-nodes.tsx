"use client"

import { useNode } from "@craftjs/core"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { cn } from "@workspace/ui/lib/utils"
import {
  getButtonBlockStyle,
  getCanvasStyle,
  getInputBlockStyle,
  getTextBlockStyle,
  resolveResponsiveProps,
} from "./editor-responsive"
import { useEditorViewport } from "./editor-viewport-context"

type TextBlockProps = {
  text: string
  fontSize: number
  color: string
  fontFamily?: string
  fontWeight?: string
  textAlign?: "left" | "center" | "right"
  lineHeight?: string
  letterSpacing?: string
  responsive?: Record<string, unknown>
}

export function TextBlock(props: TextBlockProps) {
  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({ selected: node.events.selected }))
  const viewport = useEditorViewport()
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
      className={cn(
        "my-2 rounded-xl px-1 py-1 leading-tight transition-all hover:ring-1 hover:ring-border/80",
        selected ? "shadow-sm ring-2 ring-ring/70" : ""
      )}
    >
      {String(resolved.text ?? props.text)}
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
  fullWidth?: boolean
  responsive?: Record<string, unknown>
}

export function ButtonBlock(props: ButtonBlockProps) {
  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({ selected: node.events.selected }))
  const viewport = useEditorViewport()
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
        "my-4 rounded-2xl p-1 transition-all hover:ring-1 hover:ring-border/80",
        selected ? "shadow-sm ring-2 ring-ring/70" : ""
      )}
    >
      <Button
        variant={
          (resolved.variant as ButtonBlockProps["variant"]) ?? props.variant
        }
        className={resolved.fullWidth ? "w-full" : undefined}
        style={getButtonBlockStyle(
          props as unknown as Record<string, unknown>,
          viewport
        )}
      >
        {String(resolved.text ?? props.text)}
      </Button>
    </div>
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
  children?: React.ReactNode
  backgroundColor?: string
  borderColor?: string
  textColor?: string
  borderRadius?: number
  padding?: number
  maxWidth?: number
  minHeight?: number
  responsive?: Record<string, unknown>
}

export function Canvas(props: CanvasProps) {
  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({ selected: node.events.selected }))
  const viewport = useEditorViewport()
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
        "min-h-[360px] rounded-3xl border transition-all hover:border-border",
        String(resolved.className ?? props.className ?? ""),
        selected ? "shadow-sm ring-2 ring-ring/70" : ""
      )}
      style={getCanvasStyle(
        props as unknown as Record<string, unknown>,
        viewport
      )}
    >
      {props.children}
    </div>
  )
}

Canvas.craft = {
  displayName: "Canvas",
}

type InputBlockProps = {
  placeholder: string
  backgroundColor?: string
  borderColor?: string
  textColor?: string
  fontSize?: number
  borderRadius?: number
  responsive?: Record<string, unknown>
}

export function InputBlock(props: InputBlockProps) {
  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({ selected: node.events.selected }))
  const viewport = useEditorViewport()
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
        "my-3 rounded-2xl p-1 transition-all hover:ring-1 hover:ring-border/80",
        selected ? "shadow-sm ring-2 ring-ring/70" : ""
      )}
    >
      <Input
        placeholder={String(resolved.placeholder ?? props.placeholder)}
        style={getInputBlockStyle(
          props as unknown as Record<string, unknown>,
          viewport
        )}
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
