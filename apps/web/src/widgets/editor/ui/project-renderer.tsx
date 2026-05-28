"use client"

import { useEffect, useMemo, useState } from "react"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import {
  normalizeEditorProjectContent,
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
  viewport: EditorViewport
): React.ReactNode {
  const node = tree[nodeId]
  if (!node) {
    return null
  }

  const nodeType = getResolvedName(node.type)
  const children = (node.nodes ?? []).map((childId) =>
    renderNode(tree, childId, viewport)
  )
  const props = node.props ?? {}
  const resolved = resolveResponsiveProps(props, viewport)

  if (nodeType === "TextBlock") {
    return (
      <p
        key={nodeId}
        className="my-2 leading-tight"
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
          style={getButtonBlockStyle(props, viewport)}
        >
          {String(resolved.text ?? "Button")}
        </Button>
      </div>
    )
  }

  if (nodeType === "InputBlock") {
    return (
      <div key={nodeId} className="my-3">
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
        style={getCanvasStyle(props, viewport)}
      >
        {children}
      </div>
    )
  }

  return null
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
  const resolvedViewport = viewport ?? detectedViewport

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
      {renderNode(projectContent.page, "ROOT", resolvedViewport)}
    </div>
  )
}
