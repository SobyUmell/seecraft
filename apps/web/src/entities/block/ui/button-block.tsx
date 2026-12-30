"use client"

import { ButtonView } from "./block-views"
import { useNode } from "@craftjs/core"
import { useTranslations } from "@/shared/i18n"
import { cn } from "@workspace/ui/lib/utils"
import { resolveResponsiveProps } from "../lib/responsive"
import { defaultFontFamily } from "../model/typography"
import { useEditorViewport } from "../model/viewport-context"
import { InlineText, useInlineTextEdit } from "./inline-text"
import { useBlockContextMenu } from "./use-block-context-menu"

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
  const resolved = resolveResponsiveProps(props, viewport)

  return (
    <ButtonView
      block={props}
      viewport={viewport}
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
    </ButtonView>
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
