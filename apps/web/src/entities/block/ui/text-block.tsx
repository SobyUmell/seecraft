"use client"

import { TextView } from "./block-views"
import { useNode } from "@craftjs/core"
import { useTranslations } from "@/shared/i18n"
import { cn } from "@workspace/ui/lib/utils"
import { resolveResponsiveProps } from "../lib/responsive"
import { defaultFontFamily } from "../model/typography"
import { useEditorViewport } from "../model/viewport-context"
import { InlineText, useInlineTextEdit } from "./inline-text"
import { useBlockContextMenu } from "./use-block-context-menu"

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
  const resolved = resolveResponsiveProps(props, viewport)

  return (
    <TextView
      block={props}
      viewport={viewport}
      ref={(ref) => {
        if (ref) {
          connect(drag(ref))
        }
      }}
      onDoubleClick={inlineEdit.startEditing}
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
    </TextView>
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
