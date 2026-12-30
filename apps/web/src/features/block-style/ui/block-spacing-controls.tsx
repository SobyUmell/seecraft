"use client"

import { useEditor } from "@craftjs/core"
import { useEffect, useRef, useState, type ComponentType } from "react"
import {
  getNumericValue,
  setResponsiveProp,
  useEditorViewport,
} from "@/entities/block"
import { useTranslations } from "@/shared/i18n"
import { IconButton } from "@/shared/ui"
import { Icons } from "@workspace/ui/icons"

/** Blocks whose content box can be padded (media fills its box instead). */
const paddedBlocks = new Set([
  "TextBlock",
  "ButtonBlock",
  "InputBlock",
  "CanvasBlock",
  "FormBlock",
])

const spacingStep = 4
const maxSpacing = 400

type SpacingKey = "paddingX" | "paddingY" | "marginX" | "marginY"

/** The spacing the block actually renders with, in px, read from the DOM. */
function getRenderedSpacing(
  dom: HTMLElement | null,
  blockName: string,
  key: SpacingKey
) {
  // An input block's wrapper carries layout; its padding is on the <input>.
  const target =
    key.startsWith("padding") && blockName === "InputBlock"
      ? (dom?.querySelector("input") ?? dom)
      : dom
  if (!target) {
    return 0
  }

  const style = getComputedStyle(target)
  const value = {
    paddingX: style.paddingLeft,
    paddingY: style.paddingTop,
    marginX: style.marginLeft,
    marginY: style.marginTop,
  }[key]

  return Math.round(Number.parseFloat(value) || 0)
}

function SpacingStepper({
  label,
  icon: Icon,
  value,
  onChange,
}: {
  label: string
  icon: ComponentType<{ className?: string }>
  value: number
  onChange: (value: number) => void
}) {
  const [draft, setDraft] = useState(String(value))

  useEffect(() => {
    setDraft(String(value))
  }, [value])

  function commit(next: number) {
    if (Number.isFinite(next)) {
      onChange(Math.min(Math.max(Math.round(next), 0), maxSpacing))
    }
  }

  return (
    <div className="flex items-center gap-1.5" title={label}>
      <Icon aria-hidden className="size-3.5 shrink-0 text-muted-foreground" />
      <div className="grid h-7 flex-1 grid-cols-[24px_minmax(0,1fr)_24px] overflow-hidden rounded-md border border-input bg-background focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/50">
        <button
          type="button"
          aria-label={`${label} −${spacingStep}`}
          className="text-sm text-muted-foreground hover:bg-muted hover:text-foreground"
          onClick={() => commit(value - spacingStep)}
        >
          −
        </button>
        <input
          type="number"
          aria-label={label}
          min={0}
          max={maxSpacing}
          value={draft}
          inputMode="numeric"
          onChange={(event) => {
            setDraft(event.target.value)
            if (event.target.value.trim()) {
              commit(Number(event.target.value))
            }
          }}
          onBlur={() => setDraft(String(value))}
          className="w-full min-w-0 [appearance:textfield] bg-transparent text-center text-xs tabular-nums outline-none [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
        />
        <button
          type="button"
          aria-label={`${label} +${spacingStep}`}
          className="text-sm text-muted-foreground hover:bg-muted hover:text-foreground"
          onClick={() => commit(value + spacingStep)}
        >
          +
        </button>
      </div>
    </div>
  )
}

/**
 * Toolbar button that opens a small panel for the selected block's padding
 * and margin, written for the current viewport like the inspector does.
 */
export function BlockSpacingControls({ nodeId }: { nodeId: string }) {
  const t = useTranslations()
  const viewport = useEditorViewport()
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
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

  // Close on Escape or a press anywhere outside the button and panel.
  useEffect(() => {
    if (!open) {
      return
    }

    function handlePointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false)
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false)
      }
    }

    document.addEventListener("pointerdown", handlePointerDown)
    document.addEventListener("keydown", handleKeyDown)
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown)
      document.removeEventListener("keydown", handleKeyDown)
    }
  }, [open])

  if (!block) {
    return null
  }

  const blockName = block.name
  const dom = query.node(nodeId).get()?.dom ?? null
  const hasPadding = paddedBlocks.has(blockName)

  function getValue(key: SpacingKey) {
    return (
      getNumericValue(block?.props, key, viewport) ??
      getRenderedSpacing(dom, blockName, key)
    )
  }

  function setValue(key: SpacingKey, value: number) {
    // Typing or repeated clicks become one undo step.
    actions.history
      .throttle(500)
      .setProp(nodeId, (props: Record<string, unknown>) => {
        setResponsiveProp(props, viewport, key, value)
      })
  }

  const groups: {
    title: string
    rows: {
      key: SpacingKey
      label: string
      icon: ComponentType<{ className?: string }>
    }[]
  }[] = [
    ...(hasPadding
      ? [
          {
            title: t.stylePadding,
            rows: [
              {
                key: "paddingX" as const,
                label: t.styleHorizontalPadding,
                icon: Icons.moveHorizontal,
              },
              {
                key: "paddingY" as const,
                label: t.styleVerticalPadding,
                icon: Icons.moveVertical,
              },
            ],
          },
        ]
      : []),
    {
      title: t.styleMargin,
      rows: [
        {
          key: "marginX",
          label: t.styleHorizontalMargin,
          icon: Icons.moveHorizontal,
        },
        {
          key: "marginY",
          label: t.styleVerticalMargin,
          icon: Icons.moveVertical,
        },
      ],
    },
  ]

  return (
    <div ref={rootRef} className="relative">
      <IconButton
        variant={open ? "secondary" : "ghost"}
        label={t.positionSpacing}
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={() => setOpen((value) => !value)}
      >
        <Icons.squareDashed className="size-4" />
      </IconButton>
      {open ? (
        <div
          role="dialog"
          aria-label={t.positionSpacing}
          className="absolute top-full left-0 mt-2 grid w-52 gap-3 rounded-lg border border-border bg-background p-3 shadow-md"
        >
          {groups.map((group) => (
            <div key={group.title} className="grid gap-1.5">
              <div className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
                {group.title}
              </div>
              {group.rows.map((row) => (
                <SpacingStepper
                  key={row.key}
                  label={row.label}
                  icon={row.icon}
                  value={getValue(row.key)}
                  onChange={(value) => setValue(row.key, value)}
                />
              ))}
            </div>
          ))}
        </div>
      ) : null}
    </div>
  )
}
