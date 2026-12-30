"use client"

import { useEditor } from "@craftjs/core"
import type { ComponentType, ReactNode } from "react"
import {
  resolveResponsiveProps,
  setResponsiveProp,
  useEditorViewport,
  type ScreenBox,
} from "@/entities/block"
import { useTranslations } from "@/shared/i18n"
import { IconButton } from "@/shared/ui"
import { Icons } from "@workspace/ui/icons"

type Alignment = "flex-start" | "center" | "flex-end" | "stretch"

const toolbarHeight = 36
const toolbarGap = 8
/**
 * Above this y the toolbar would slide under the editor header and the
 * Visual/Logic switch, so it is placed below the block instead.
 */
const minToolbarTop = 140

const mediaNodeNames = new Set(["ImageBlock", "VideoBlock"])

/** Intrinsic width/height of the image or video rendered inside a block. */
function getMediaSize(dom: HTMLElement | null) {
  const media = dom?.querySelector("img, video")

  if (media instanceof HTMLImageElement) {
    return { width: media.naturalWidth, height: media.naturalHeight }
  }
  if (media instanceof HTMLVideoElement) {
    return { width: media.videoWidth, height: media.videoHeight }
  }
  return null
}

type BlockPositionToolbarProps = {
  nodeId: string
  /** The selected block's on-screen rectangle. */
  box: ScreenBox
  /** Extra controls (e.g. color swatches) shown before the parent button. */
  children?: ReactNode
}

/**
 * Floating toolbar over the selected block: align it inside its parent,
 * reorder it among its siblings, or jump to the parent block.
 */
export function BlockPositionToolbar({
  nodeId,
  box,
  children,
}: BlockPositionToolbarProps) {
  const t = useTranslations()
  const viewport = useEditorViewport()
  const { actions, query, placement } = useEditor((state) => {
    const node = state.nodes[nodeId]
    const parentId = node?.data.parent
    const parent = parentId ? state.nodes[parentId] : undefined

    if (!node || !parentId || !parent) {
      return { placement: null }
    }

    return {
      placement: {
        name: node.data.name,
        props: node.data.props as Record<string, unknown>,
        parentId,
        parentProps: parent.data.props as Record<string, unknown>,
        siblingIds: parent.data.nodes,
      },
    }
  })

  if (!placement) {
    return null
  }

  const { parentId, siblingIds } = placement
  const resolved = resolveResponsiveProps(placement.props, viewport)
  // Blocks flow along their parent's direction: in a column, alignment is
  // horizontal and reordering is up/down; in a row it is the other way round.
  const isRow =
    resolveResponsiveProps(placement.parentProps, viewport).direction === "row"
  const index = siblingIds.indexOf(nodeId)
  const activeAlignment: Alignment | null =
    resolved.alignSelf === "stretch" || (!isRow && resolved.fullWidth)
      ? "stretch"
      : resolved.alignSelf === "flex-start" ||
          resolved.alignSelf === "center" ||
          resolved.alignSelf === "flex-end"
        ? resolved.alignSelf
        : null

  function align(alignment: Alignment) {
    actions.setProp(nodeId, (props: Record<string, unknown>) => {
      setResponsiveProp(props, viewport, "alignSelf", alignment)

      // A full-width block has no room to move sideways, so start/center/end
      // release full width and stretch restores it.
      if (!isRow) {
        setResponsiveProp(props, viewport, "fullWidth", alignment === "stretch")
      }
    })
  }

  const isMedia = mediaNodeNames.has(placement.name)

  // Keep the current width and derive the height from the media's intrinsic
  // ratio, so the box hugs the image/video with no crop or letterbox bars.
  function fitAspectRatio() {
    const dom = query.node(nodeId).get()?.dom ?? null
    const media = getMediaSize(dom)
    if (!dom || !media || media.width === 0 || media.height === 0) {
      return
    }

    const height = Math.round((dom.offsetWidth * media.height) / media.width)
    actions.setProp(nodeId, (props: Record<string, unknown>) => {
      setResponsiveProp(props, viewport, "height", height)
    })
  }

  function move(offset: -1 | 1) {
    // Craft counts the target index before the node leaves its old slot.
    actions.move(nodeId, parentId, offset < 0 ? index - 1 : index + 2)
  }

  const alignButtons: {
    alignment: Alignment
    label: string
    icon: ComponentType<{ className?: string }>
  }[] = isRow
    ? [
        {
          alignment: "flex-start",
          label: t.positionAlignTop,
          icon: Icons.alignStartHorizontal,
        },
        {
          alignment: "center",
          label: t.positionAlignMiddle,
          icon: Icons.alignCenterHorizontal,
        },
        {
          alignment: "flex-end",
          label: t.positionAlignBottom,
          icon: Icons.alignEndHorizontal,
        },
        {
          alignment: "stretch",
          label: t.positionStretchHeight,
          icon: Icons.stretchVertical,
        },
      ]
    : [
        {
          alignment: "flex-start",
          label: t.positionAlignLeft,
          icon: Icons.alignStartVertical,
        },
        {
          alignment: "center",
          label: t.positionAlignCenter,
          icon: Icons.alignCenterVertical,
        },
        {
          alignment: "flex-end",
          label: t.positionAlignRight,
          icon: Icons.alignEndVertical,
        },
        {
          alignment: "stretch",
          label: t.positionStretchWidth,
          icon: Icons.stretchHorizontal,
        },
      ]

  const moveButtons = [
    {
      offset: -1 as const,
      label: isRow ? t.positionMoveLeft : t.positionMoveUp,
      icon: isRow ? Icons.arrowLeft : Icons.arrowUp,
      disabled: index <= 0,
    },
    {
      offset: 1 as const,
      label: isRow ? t.positionMoveRight : t.positionMoveDown,
      icon: isRow ? Icons.arrowRight : Icons.arrowDown,
      disabled: index < 0 || index >= siblingIds.length - 1,
    },
  ]

  const aboveTop = box.top - toolbarHeight - toolbarGap
  // When flipped below, clear the bottom resize handle as well.
  const top =
    aboveTop >= minToolbarTop ? aboveTop : box.top + box.height + toolbarGap + 8

  return (
    <div
      role="toolbar"
      aria-label={t.positionToolbar}
      className="fixed z-30 flex items-center gap-0.5 rounded-lg border border-border bg-background p-0.5 shadow-md"
      style={{ left: Math.max(8, box.left), top, height: toolbarHeight }}
    >
      {alignButtons.map(({ alignment, label, icon: Icon }) => (
        <IconButton
          key={alignment}
          variant={activeAlignment === alignment ? "secondary" : "ghost"}
          label={label}
          aria-pressed={activeAlignment === alignment}
          onClick={() => align(alignment)}
        >
          <Icon className="size-4" />
        </IconButton>
      ))}
      <div aria-hidden className="mx-1 h-4 w-px bg-border" />
      {moveButtons.map(({ offset, label, icon: Icon, disabled }) => (
        <IconButton
          key={offset}
          variant="ghost"
          label={label}
          disabled={disabled}
          onClick={() => move(offset)}
        >
          <Icon className="size-4" />
        </IconButton>
      ))}
      <div aria-hidden className="mx-1 h-4 w-px bg-border" />
      {children}
      {isMedia ? (
        <IconButton
          variant="ghost"
          label={t.positionFitAspectRatio}
          disabled={!resolved.src}
          onClick={fitAspectRatio}
        >
          <Icons.proportions className="size-4" />
        </IconButton>
      ) : null}
      <IconButton
        variant="ghost"
        label={t.positionSelectParent}
        disabled={parentId === "ROOT"}
        onClick={() => actions.selectNode(parentId)}
      >
        <Icons.cornerLeftUp className="size-4" />
      </IconButton>
    </div>
  )
}
