"use client"

import { Element, Frame, useEditor } from "@craftjs/core"
import {
  Eye,
  Grid3x3,
  Monitor,
  Redo2,
  Save,
  Smartphone,
  Square,
  Tablet,
  Undo2,
  ZoomIn,
  ZoomOut,
} from "lucide-react"
import { useEffect, useMemo, useRef, useState } from "react"
import { Button } from "@workspace/ui/components/button"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"
import { cn } from "@workspace/ui/lib/utils"
import { ButtonBlock, TextBlock } from "./craft-nodes"
import { cloneNodeTree, getNodeLabel } from "./editor-node-utils"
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

const desktopStageWidth = 1180
const minZoom = 0.7
const maxZoom = 1.5
const zoomStep = 0.1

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

function clampZoom(value: number) {
  return Math.min(maxZoom, Math.max(minZoom, value))
}

function getViewportIcon(viewport: EditorViewport) {
  if (viewport === "tablet") {
    return Tablet
  }

  if (viewport === "mobile") {
    return Smartphone
  }

  return Monitor
}

function isTypingTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) {
    return false
  }

  const tagName = target.tagName
  return (
    target.isContentEditable ||
    tagName === "INPUT" ||
    tagName === "TEXTAREA" ||
    tagName === "SELECT"
  )
}

type EditorCanvasProps = {
  projectId: string | null
  initialContent: Record<string, unknown> | null
  onSave: (content: Record<string, unknown>) => void
  onPreview: (content: Record<string, unknown>) => void
  isSaving: boolean
  canSave: boolean
  statusMessage?: string
  viewport: EditorViewport
}

export function EditorCanvas({
  projectId,
  initialContent,
  onSave,
  onPreview,
  isSaving,
  canSave,
  statusMessage,
  viewport,
}: EditorCanvasProps) {
  const { actions, query, selectedNodeId, nodes } = useEditor((state) => {
    const [currentSelectedNodeId] = Array.from(state.events.selected)

    return {
      selectedNodeId: currentSelectedNodeId,
      nodes: state.nodes,
    }
  })
  const viewportWidth = getViewportCanvasWidth(viewport)
  const stageWidth = viewportWidth ?? desktopStageWidth
  const ViewportIcon = getViewportIcon(viewport)
  const stageRef = useRef<HTMLDivElement | null>(null)
  const lastLoadedContentKeyRef = useRef<string | null>(null)
  const [zoom, setZoom] = useState(1)
  const [showGrid, setShowGrid] = useState(true)
  const [showFrame, setShowFrame] = useState(true)
  const [stageHeight, setStageHeight] = useState(0)
  const historyActions = actions.history as {
    undo?: () => void
    redo?: () => void
  }

  const selectedNode = selectedNodeId ? nodes[selectedNodeId] : undefined
  const selectedLabel = selectedNodeId
    ? selectedNodeId === "ROOT"
      ? "Page canvas"
      : getNodeLabel(selectedNode)
    : "Nothing selected"
  const nodeCount = Math.max(Object.keys(nodes).length - 1, 0)
  const serializedInitialContent = useMemo(() => {
    if (!initialContent) {
      return null
    }

    const normalized = normalizeSerializedContent(initialContent)
    if (!normalized) {
      return null
    }

    return JSON.stringify(normalized)
  }, [initialContent])
  const selectedTrail = useMemo(() => {
    if (!selectedNodeId) {
      return ["Page"]
    }

    const trail: string[] = []
    let currentId: string | null = selectedNodeId

    while (currentId) {
      trail.unshift(
        currentId === "ROOT" ? "Page" : getNodeLabel(nodes[currentId])
      )
      currentId = nodes[currentId]?.data.parent ?? null
    }

    return trail
  }, [nodes, selectedNodeId])

  useEffect(() => {
    if (!projectId || !serializedInitialContent) {
      return
    }

    const nextLoadedContentKey = `${projectId}:${serializedInitialContent}`
    if (lastLoadedContentKeyRef.current === nextLoadedContentKey) {
      return
    }

    try {
      lastLoadedContentKeyRef.current = nextLoadedContentKey
      actions.deserialize(serializedInitialContent)
    } catch {
      lastLoadedContentKeyRef.current = null
      return
    }
  }, [actions, projectId, serializedInitialContent])

  useEffect(() => {
    if (!stageRef.current || typeof ResizeObserver === "undefined") {
      return
    }

    const element = stageRef.current

    function updateStageMetrics() {
      setStageHeight(element.offsetHeight)
    }

    updateStageMetrics()

    const observer = new ResizeObserver(() => {
      updateStageMetrics()
    })

    observer.observe(element)

    return () => observer.disconnect()
  }, [nodes, showFrame])

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      const isMetaKey = event.metaKey || event.ctrlKey

      if (isMetaKey && event.key.toLowerCase() === "s") {
        event.preventDefault()
        handleSave()
        return
      }

      if (isTypingTarget(event.target)) {
        return
      }

      if (isMetaKey && event.key.toLowerCase() === "z") {
        event.preventDefault()

        if (event.shiftKey) {
          historyActions.redo?.()
          return
        }

        historyActions.undo?.()
        return
      }

      if (
        (event.key === "Delete" || event.key === "Backspace") &&
        selectedNodeId &&
        selectedNodeId !== "ROOT"
      ) {
        event.preventDefault()
        actions.delete(selectedNodeId)
        return
      }

      if (event.key === "Escape") {
        event.preventDefault()
        actions.selectNode()
      }
    }

    window.addEventListener("keydown", handleKeyDown)

    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [actions, historyActions, selectedNodeId])

  function serializeContent() {
    return JSON.parse(query.serialize()) as Record<string, unknown>
  }

  function handleSave() {
    if (!canSave) {
      return
    }

    onSave(serializeContent())
  }

  function handlePreview() {
    if (!canSave) {
      return
    }

    onPreview(serializeContent())
  }

  function duplicateSelectedNode() {
    if (!selectedNodeId || selectedNodeId === "ROOT") {
      return
    }

    const parentId = nodes[selectedNodeId]?.data.parent
    if (!parentId) {
      return
    }

    const siblingIds = nodes[parentId]?.data.nodes ?? []
    const currentIndex = siblingIds.indexOf(selectedNodeId)
    const duplicatedTree = cloneNodeTree(
      query.node(selectedNodeId).toNodeTree()
    )

    actions.addNodeTree(duplicatedTree, parentId, currentIndex + 1)
    actions.selectNode(duplicatedTree.rootNodeId)
  }

  function changeZoom(delta: number) {
    setZoom((currentZoom) => clampZoom(currentZoom + delta))
  }

  return (
    <Card className="h-full min-h-[520px] overflow-hidden border-white/60 bg-white/80 shadow-[0_24px_70px_rgba(45,64,120,0.14)] backdrop-blur dark:border-white/10 dark:bg-slate-950/60 dark:shadow-[0_24px_70px_rgba(3,8,24,0.55)]">
      <CardHeader className="gap-4 border-b border-border/70 bg-[linear-gradient(180deg,rgba(255,255,255,0.92),rgba(248,250,252,0.78))] dark:bg-[linear-gradient(180deg,rgba(15,23,42,0.9),rgba(15,23,42,0.72))]">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <CardTitle className="text-sm">Canvas studio</CardTitle>
            <p className="text-xs text-muted-foreground">
              Zoom, inspect, reorder, and fine-tune the stage before you save.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={handlePreview}
              disabled={!canSave}
            >
              <Eye className="size-3.5" />
              Preview
            </Button>
            <Button
              size="sm"
              onClick={handleSave}
              disabled={isSaving || !canSave}
            >
              <Save className="size-3.5" />
              {isSaving ? "Saving..." : "Save"}
            </Button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-border/70 bg-background/75 p-2 shadow-sm dark:bg-slate-900/70">
          <Button
            size="sm"
            variant="ghost"
            onClick={() => historyActions.undo?.()}
          >
            <Undo2 className="size-3.5" />
            Undo
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => historyActions.redo?.()}
          >
            <Redo2 className="size-3.5" />
            Redo
          </Button>

          <div className="mx-1 hidden h-6 w-px bg-border/70 sm:block" />

          <Button
            size="sm"
            variant={showGrid ? "default" : "ghost"}
            onClick={() => setShowGrid((currentValue) => !currentValue)}
          >
            <Grid3x3 className="size-3.5" />
            Grid
          </Button>
          <Button
            size="sm"
            variant={showFrame ? "default" : "ghost"}
            onClick={() => setShowFrame((currentValue) => !currentValue)}
          >
            <Square className="size-3.5" />
            Frame
          </Button>

          <div className="mx-1 hidden h-6 w-px bg-border/70 sm:block" />

          <Button
            size="sm"
            variant="ghost"
            onClick={() => changeZoom(-zoomStep)}
          >
            <ZoomOut className="size-3.5" />
          </Button>
          <button
            type="button"
            onClick={() => setZoom(1)}
            className="rounded-lg px-2 py-1 text-xs font-medium text-foreground transition-colors hover:bg-muted"
          >
            {Math.round(zoom * 100)}%
          </button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => changeZoom(zoomStep)}
          >
            <ZoomIn className="size-3.5" />
          </Button>
        </div>
      </CardHeader>

      <CardContent className="flex h-[calc(100%-164px)] flex-col gap-4 overflow-hidden p-4">
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-background/80 px-3 py-1.5 font-medium text-foreground">
            <ViewportIcon className="size-3.5" />
            {viewport} canvas
          </span>
          <span className="rounded-full border border-border/70 bg-background/80 px-3 py-1.5">
            {stageWidth}px wide stage
          </span>
          <span className="rounded-full border border-border/70 bg-background/80 px-3 py-1.5">
            {nodeCount} editable items
          </span>
          <span className="rounded-full border border-border/70 bg-background/80 px-3 py-1.5">
            Selected: {selectedLabel}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-border/60 bg-background/60 px-3 py-2 text-xs text-muted-foreground">
          {selectedTrail.map((segment, index) => (
            <div
              key={`${segment}-${index}`}
              className="flex items-center gap-2"
            >
              {index > 0 ? (
                <span className="text-muted-foreground/60">/</span>
              ) : null}
              <span className="font-medium text-foreground">{segment}</span>
            </div>
          ))}
          {selectedNodeId && selectedNodeId !== "ROOT" ? (
            <>
              <span className="mx-1 text-muted-foreground/60">|</span>
              <Button size="sm" variant="ghost" onClick={duplicateSelectedNode}>
                Duplicate
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => actions.delete(selectedNodeId)}
              >
                Remove
              </Button>
            </>
          ) : null}
        </div>

        {statusMessage ? (
          <p className="text-xs text-muted-foreground">{statusMessage}</p>
        ) : null}

        <div className="relative flex-1 overflow-auto rounded-[28px] border border-white/70 bg-[radial-gradient(circle_at_top,_rgba(200,214,255,0.55),_rgba(248,250,252,0.95)_34%,_rgba(226,232,240,0.95)_100%)] p-4 shadow-inner dark:border-white/10 dark:bg-[radial-gradient(circle_at_top,_rgba(44,61,104,0.5),_rgba(15,23,42,0.96)_34%,_rgba(2,6,23,0.96)_100%)]">
          {showGrid ? (
            <div
              className="pointer-events-none absolute inset-0 opacity-25"
              style={{
                backgroundImage:
                  "linear-gradient(to right, rgba(148,163,184,0.24) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.24) 1px, transparent 1px)",
                backgroundSize: "24px 24px",
              }}
            />
          ) : null}

          <div className="relative mx-auto min-h-full w-max px-4 pb-8">
            <div
              className="transition-[height,width] duration-150"
              style={{
                height: stageHeight ? stageHeight * zoom : undefined,
                width: stageWidth * zoom,
              }}
            >
              <div
                ref={stageRef}
                className="origin-top transition-transform duration-150"
                style={{ transform: `scale(${zoom})`, width: stageWidth }}
              >
                <div
                  className={cn(
                    "overflow-hidden border border-white/75 bg-card shadow-[0_30px_80px_rgba(15,23,42,0.16)] dark:border-white/10 dark:shadow-[0_30px_80px_rgba(2,6,23,0.6)]",
                    showFrame ? "rounded-[28px]" : "rounded-2xl"
                  )}
                >
                  {showFrame ? (
                    <div className="flex items-center justify-between border-b border-border/70 bg-background/88 px-4 py-3 backdrop-blur">
                      <div className="flex items-center gap-2">
                        <span className="size-2.5 rounded-full bg-rose-400" />
                        <span className="size-2.5 rounded-full bg-amber-400" />
                        <span className="size-2.5 rounded-full bg-emerald-400" />
                      </div>
                      <div className="rounded-full border border-border/70 bg-background/80 px-3 py-1 text-[11px] font-medium text-muted-foreground">
                        {viewport}.seecraft.local
                      </div>
                      <div className="w-12" />
                    </div>
                  ) : null}

                  <div className="bg-card/95 p-6 sm:p-8">
                    <Frame>
                      <Element
                        is="div"
                        canvas
                        className="min-h-[480px] rounded-3xl border border-dashed border-border/80 bg-card p-8 shadow-[inset_0_1px_0_rgba(255,255,255,0.5)]"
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
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
