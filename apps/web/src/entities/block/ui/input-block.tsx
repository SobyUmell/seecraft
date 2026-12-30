"use client"

import { InputView } from "./block-views"
import { useNode } from "@craftjs/core"
import { useTranslations } from "@/shared/i18n"
import { cn } from "@workspace/ui/lib/utils"
import { getInputBlockStyle, resolveResponsiveProps } from "../lib/responsive"
import { useEditorViewport } from "../model/viewport-context"
import { useBlockContextMenu } from "./use-block-context-menu"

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
  const resolved = resolveResponsiveProps(props, viewport)

  const {
    alignSelf,
    width,
    height,
    minWidth,
    maxWidth,
    marginInline,
    marginBlock,
    ...inputStyle
  } = getInputBlockStyle(props, viewport)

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
        marginInline,
        marginBlock,
        borderRadius: inputStyle.borderRadius,
      }}
      onContextMenu={handleContextMenu}
    >
      <InputView
        placeholder={resolved.placeholder ?? props.placeholder}
        fallback={t.rendererDefaultInput}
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
