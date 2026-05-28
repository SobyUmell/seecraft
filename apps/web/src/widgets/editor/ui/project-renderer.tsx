"use client"

import { useEffect, useMemo, useState } from "react"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import {
  normalizeEditorProjectContent,
  type LogicEvent,
  type PopupDefinition,
  type SerializedNode,
  type SerializedTree,
} from "@/src/entities/project/model/editor-content"
import {
  getButtonBlockStyle,
  getCanvasStyle,
  getInputBlockStyle,
  getTextBlockStyle,
  resolveResponsiveProps,
  resolveViewportFromWidth,
  type EditorViewport,
} from "./editor-responsive"

type RenderHandlers = {
  clickableNodeIds: Set<string>
  onNodeClick: (nodeId: string) => void
}

function getResolvedName(type: SerializedNode["type"]) {
  if (!type) {
    return undefined
  }

  if (typeof type === "string") {
    return type
  }

  return type.resolvedName
}

function renderNode(
  tree: SerializedTree,
  nodeId: string,
  viewport: EditorViewport,
  handlers?: RenderHandlers
): React.ReactNode {
  const node = tree[nodeId]
  if (!node) {
    return null
  }

  const nodeType = getResolvedName(node.type)
  const children = (node.nodes ?? []).map((childId) =>
    renderNode(tree, childId, viewport, handlers)
  )
  const props = node.props ?? {}
  const resolved = resolveResponsiveProps(props, viewport)
  const isClickable = handlers?.clickableNodeIds.has(nodeId) ?? false

  function triggerNode(event: React.MouseEvent<HTMLElement>) {
    if (!isClickable) {
      return
    }

    event.preventDefault()
    event.stopPropagation()
    handlers?.onNodeClick(nodeId)
  }

  if (nodeType === "TextBlock") {
    return (
      <p
        key={nodeId}
        className={
          isClickable
            ? "my-2 cursor-pointer leading-tight"
            : "my-2 leading-tight"
        }
        onClick={triggerNode}
        style={getTextBlockStyle(props, viewport)}
      >
        {String(resolved.text ?? "Text")}
      </p>
    )
  }

  if (nodeType === "ButtonBlock") {
    return (
      <div key={nodeId} className="my-4">
        <Button
          variant={
            (resolved.variant as "default" | "outline" | "secondary") ??
            "default"
          }
          className={resolved.fullWidth ? "w-full" : undefined}
          onClick={triggerNode}
          style={getButtonBlockStyle(props, viewport)}
        >
          {String(resolved.text ?? "Button")}
        </Button>
      </div>
    )
  }

  if (nodeType === "InputBlock") {
    return (
      <div
        key={nodeId}
        className={isClickable ? "my-3 cursor-pointer" : "my-3"}
        onClick={triggerNode}
      >
        <Input
          placeholder={String(resolved.placeholder ?? "Input")}
          disabled
          style={getInputBlockStyle(props, viewport)}
        />
      </div>
    )
  }

  if (nodeType === "Canvas" || nodeType === "div") {
    return (
      <div
        key={nodeId}
        className={String(resolved.className ?? "")}
        onClick={triggerNode}
        style={getCanvasStyle(props, viewport)}
      >
        {children}
      </div>
    )
  }

  return null
}

function getPopupForEvent(
  event: LogicEvent | undefined,
  popups: PopupDefinition[]
) {
  if (!event?.popupId) {
    return null
  }

  return popups.find((popup) => popup.id === event.popupId) ?? null
}

type ProjectRendererProps = {
  content: Record<string, unknown>
  viewport?: EditorViewport
}

export function ProjectRenderer({ content, viewport }: ProjectRendererProps) {
  const projectContent = useMemo(
    () => normalizeEditorProjectContent(content),
    [content]
  )
  const [detectedViewport, setDetectedViewport] = useState<EditorViewport>(
    viewport ?? "desktop"
  )
  const [activePopupId, setActivePopupId] = useState<string | null>(null)
  const resolvedViewport = viewport ?? detectedViewport
  const clickEventsBySourceNodeId = useMemo(() => {
    const events = new Map<string, LogicEvent>()

    for (const event of projectContent.logic.events) {
      if (event.eventType !== "click" || event.actionType !== "showPopup") {
        continue
      }

      if (!getPopupForEvent(event, projectContent.popups)) {
        continue
      }

      events.set(event.sourceNodeId, event)
    }

    return events
  }, [projectContent.logic.events, projectContent.popups])
  const activePopup = activePopupId
    ? (projectContent.popups.find((popup) => popup.id === activePopupId) ??
      null)
    : null

  useEffect(() => {
    if (viewport || typeof window === "undefined") {
      return
    }

    function syncViewport() {
      setDetectedViewport(resolveViewportFromWidth(window.innerWidth))
    }

    syncViewport()
    window.addEventListener("resize", syncViewport)

    return () => window.removeEventListener("resize", syncViewport)
  }, [viewport])

  return (
    <div className="relative">
      {renderNode(projectContent.page, "ROOT", resolvedViewport, {
        clickableNodeIds: new Set(clickEventsBySourceNodeId.keys()),
        onNodeClick: (nodeId) => {
          const event = clickEventsBySourceNodeId.get(nodeId)
          if (event?.popupId) {
            setActivePopupId(event.popupId)
          }
        },
      })}

      {activePopup ? (
        <div
          className="absolute inset-0 z-20 grid place-items-center p-4"
          style={{ background: activePopup.frame.overlayColor }}
          onClick={() => setActivePopupId(null)}
        >
          <div
            className="relative max-w-full border border-border shadow-2xl"
            style={{
              width: activePopup.frame.width,
              background: activePopup.frame.panelBackground,
              borderRadius: activePopup.frame.borderRadius,
              padding: activePopup.frame.padding,
            }}
            onClick={(event) => event.stopPropagation()}
          >
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="absolute top-3 right-3 z-10"
              onClick={() => setActivePopupId(null)}
            >
              Close
            </Button>
            {renderNode(activePopup.content, "ROOT", resolvedViewport)}
          </div>
        </div>
      ) : null}
    </div>
  )
}
