"use client"

import { Element, Frame, useEditor } from "@craftjs/core"
import { useEffect } from "react"
import { Button } from "@workspace/ui/components/button"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"
import { ButtonBlock, TextBlock } from "./craft-nodes"
import {
  getViewportCanvasWidth,
  type EditorViewport,
} from "./editor-responsive"

type NodeType = string | { resolvedName?: string }

type SerializedNode = {
  type?: NodeType
  displayName?: string
  nodes?: string[]
}

function getResolvedName(type: NodeType | undefined) {
  if (!type) {
    return undefined
  }

  if (typeof type === "string") {
    return type
  }

  return type.resolvedName
}

function setResolvedName(node: SerializedNode, resolvedName: string) {
  if (typeof node.type === "string") {
    node.type = resolvedName
    return
  }

  node.type = { resolvedName }
}

function normalizeSerializedContent(content: Record<string, unknown>) {
  let normalized: Record<string, SerializedNode>

  try {
    normalized = JSON.parse(JSON.stringify(content)) as Record<
      string,
      SerializedNode
    >
  } catch {
    return null
  }

  if (!("ROOT" in normalized)) {
    return null
  }

  for (const node of Object.values(normalized)) {
    const resolvedName = getResolvedName(node.type)

    if (resolvedName === "Text") {
      setResolvedName(node, "TextBlock")
    }

    if (resolvedName === "Button") {
      setResolvedName(node, "ButtonBlock")
    }

    if (resolvedName === "Input") {
      setResolvedName(node, "InputBlock")
    }
  }

  const root = normalized.ROOT
  const rootName = getResolvedName(root?.type)

  if (rootName === "Canvas") {
    root.type = "div"
    root.displayName = "div"
  }

  if (!getResolvedName(root?.type)) {
    return null
  }

  const knownIds = new Set(Object.keys(normalized))
  for (const node of Object.values(normalized)) {
    if (Array.isArray(node.nodes)) {
      node.nodes = node.nodes.filter((id) => knownIds.has(id))
    }
  }

  return normalized
}

type EditorCanvasProps = {
  initialContent: Record<string, unknown> | null
  onSave: (content: Record<string, unknown>) => void
  onPreview: (content: Record<string, unknown>) => void
  isSaving: boolean
  canSave: boolean
  statusMessage?: string
  viewport: EditorViewport
}

export function EditorCanvas({
  initialContent,
  onSave,
  onPreview,
  isSaving,
  canSave,
  statusMessage,
  viewport,
}: EditorCanvasProps) {
  const { actions, query } = useEditor()
  const viewportWidth = getViewportCanvasWidth(viewport)

  useEffect(() => {
    if (!initialContent) {
      return
    }

    const normalized = normalizeSerializedContent(initialContent)
    if (!normalized) {
      return
    }

    try {
      actions.deserialize(JSON.stringify(normalized))
    } catch {
      return
    }
  }, [actions, initialContent])

  function handleSave() {
    const serialized = query.serialize()
    onSave(JSON.parse(serialized) as Record<string, unknown>)
  }

  function handlePreview() {
    const serialized = query.serialize()
    onPreview(JSON.parse(serialized) as Record<string, unknown>)
  }

  return (
    <Card className="h-full min-h-[520px]">
      <CardHeader className="flex-row items-center justify-between">
        <CardTitle className="text-sm">Canvas</CardTitle>
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={handlePreview}
            disabled={!canSave}
          >
            Preview
          </Button>
          <Button
            size="sm"
            onClick={handleSave}
            disabled={isSaving || !canSave}
          >
            {isSaving ? "Saving..." : "Save"}
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {statusMessage ? (
          <p className="mb-3 text-xs text-muted-foreground">{statusMessage}</p>
        ) : null}
        <div className="rounded-xl bg-background/60 p-4">
          <div className="mb-3 text-xs text-muted-foreground">
            Editing {viewport} layout
          </div>
          <div
            className="mx-auto max-w-full transition-all duration-200"
            style={{ width: viewportWidth ? `${viewportWidth}px` : "100%" }}
          >
            <Frame>
              <Element
                is="div"
                canvas
                className="min-h-[480px] rounded-xl border border-dashed border-border bg-card p-8 shadow-inner"
              >
                <TextBlock
                  text="Start editing your landing page"
                  fontSize={32}
                  color="#18181b"
                />
                <ButtonBlock text="Call to action" variant="default" />
              </Element>
            </Frame>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
