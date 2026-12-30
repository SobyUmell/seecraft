"use client"

import { useEditor } from "@craftjs/core"
import {
  resolveResponsiveProps,
  setResponsiveProp,
  useEditorViewport,
} from "@/entities/block"
import { useTranslations } from "@/shared/i18n"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@workspace/ui/components/tooltip"
import { Icons } from "@workspace/ui/icons"

import { toHexColor } from "../lib/color"
type ColorSlot = {
  propKey: string
  kind: "background" | "text"
}

/** Which color props each block type exposes in the floating toolbar. */
const colorSlotsByBlock: Record<string, ColorSlot[]> = {
  TextBlock: [{ propKey: "color", kind: "text" }],
  ButtonBlock: [
    { propKey: "backgroundColor", kind: "background" },
    { propKey: "textColor", kind: "text" },
  ],
  InputBlock: [
    { propKey: "backgroundColor", kind: "background" },
    { propKey: "textColor", kind: "text" },
  ],
  CanvasBlock: [
    { propKey: "backgroundColor", kind: "background" },
    { propKey: "textColor", kind: "text" },
  ],
  FormBlock: [
    { propKey: "backgroundColor", kind: "background" },
    { propKey: "textColor", kind: "text" },
  ],
}

/** The color the block actually renders with, read from the DOM. */
function getRenderedColor(
  dom: HTMLElement | null,
  blockName: string,
  kind: ColorSlot["kind"]
) {
  // An input block's wrapper carries layout only; colors live on the <input>.
  const target =
    blockName === "InputBlock" ? (dom?.querySelector("input") ?? dom) : dom
  if (!target) {
    return null
  }

  const style = getComputedStyle(target)
  return toHexColor(kind === "text" ? style.color : style.backgroundColor)
}

/**
 * Background/text color swatches for the selected block, shown in the
 * floating toolbar so colors can be changed without opening the inspector.
 */
export function BlockColorControls({ nodeId }: { nodeId: string }) {
  const t = useTranslations()
  const viewport = useEditorViewport()
  const { actions, query, block } = useEditor((state) => {
    const node = state.nodes[nodeId]

    return {
      block: node
        ? {
            name: node.data.name,
            props: node.data.props as Record<string, unknown>,
          }
        : null,
    }
  })
  const slots = block ? colorSlotsByBlock[block.name] : undefined

  if (!block || !slots) {
    return null
  }

  const resolved = resolveResponsiveProps(block.props, viewport)
  const dom = query.node(nodeId).get()?.dom ?? null

  function updateColor(propKey: string, value: string) {
    // Dragging inside the picker fires many changes; merge them into one
    // undo step.
    actions.history
      .throttle(500)
      .setProp(nodeId, (props: Record<string, unknown>) => {
        setResponsiveProp(props, viewport, propKey, value)
      })
  }

  return (
    <>
      {slots.map(({ propKey, kind }) => {
        const label =
          kind === "background" ? t.styleBackgroundColor : t.styleTextColor
        const color =
          toHexColor(String(resolved[propKey] ?? "")) ??
          getRenderedColor(dom, block.name, kind) ??
          (kind === "background" ? "#ffffff" : "#111827")

        return (
          <Tooltip key={propKey}>
            <TooltipTrigger asChild>
              <label className="relative grid size-8 cursor-pointer place-items-center rounded-md focus-within:ring-2 focus-within:ring-ring/50 hover:bg-muted">
                {kind === "background" ? (
                  <span
                    aria-hidden
                    className="size-4 rounded-full border border-foreground/20 shadow-inner"
                    style={{ backgroundColor: color }}
                  />
                ) : (
                  <span aria-hidden className="grid justify-items-center">
                    <Icons.type className="size-3.5" />
                    <span
                      className="mt-0.5 h-1 w-4 rounded-full border border-border/60"
                      style={{ backgroundColor: color }}
                    />
                  </span>
                )}
                <input
                  type="color"
                  aria-label={label}
                  value={color}
                  onChange={(event) => updateColor(propKey, event.target.value)}
                  className="absolute inset-0 size-full cursor-pointer opacity-0"
                />
              </label>
            </TooltipTrigger>
            <TooltipContent sideOffset={4}>{label}</TooltipContent>
          </Tooltip>
        )
      })}
      <div aria-hidden className="mx-1 h-4 w-px bg-border" />
    </>
  )
}
