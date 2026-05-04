"use client"

import { Element, Frame, useEditor } from "@craftjs/core"
import {
  Eye,
  Monitor,
  Redo2,
  Save,
  Smartphone,
  Tablet,
  Undo2,
  ZoomIn,
  ZoomOut,
} from "lucide-react"
import { useEffect, useMemo, useRef, useState } from "react"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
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
  clampCanvasWidth,
  maxEditorCanvasWidth,
  minEditorCanvasWidth,
  type EditorViewport,
} from "./editor-responsive"

type NodeType = string | { resolvedName?: string }

type SerializedNode = {
  type?: NodeType
  displayName?: string
  isCanvas?: boolean
  nodes?: string[]
}

const minZoom = 0.7
const maxZoom = 1.5
const zoomStep = 0.1
const viewportIcons = {
  desktop: Monitor,
  tablet: Tablet,
  mobile: Smartphone,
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

    if (resolvedName === "Canvas") {
      node.isCanvas = true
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
  canvasWidth: number
  onCanvasWidthChange: (width: number) => void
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
  canvasWidth,
  onCanvasWidthChange,
  viewport,
}: EditorCanvasProps) {
  const { actions, query, selectedNodeId, nodes } = useEditor((state) => {
    const [currentSelectedNodeId] = Array.from(state.events.selected)

    return {
      selectedNodeId: currentSelectedNodeId,
      nodes: state.nodes,
    }
  })
  const stageWidth = canvasWidth
  const ViewportIcon = viewportIcons[viewport]
  const stageRef = useRef<HTMLDivElement | null>(null)
  const stageViewportRef = useRef<HTMLDivElement | null>(null)
  const lastLoadedContentKeyRef = useRef<string | null>(null)
  const panStateRef = useRef<{
    pointerId: number
    startX: number
    startY: number
    scrollLeft: number
    scrollTop: number
  } | null>(null)
  const [zoom, setZoom] = useState(1)
  const [stageHeight, setStageHeight] = useState(0)
  const [draftCanvasWidth, setDraftCanvasWidth] = useState(String(canvasWidth))
  const [isPanKeyPressed, setIsPanKeyPressed] = useState(false)
  const [isPanning, setIsPanning] = useState(false)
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
    setDraftCanvasWidth(String(canvasWidth))
  }, [canvasWidth])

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
    function resetPanState() {
      const scrollViewport = stageViewportRef.current
      const activePointerId = panStateRef.current?.pointerId

      if (
        scrollViewport &&
        activePointerId !== undefined &&
        scrollViewport.hasPointerCapture(activePointerId)
      ) {
        scrollViewport.releasePointerCapture(activePointerId)
      }

      panStateRef.current = null
      setIsPanning(false)
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.code === "Space" && !isTypingTarget(event.target)) {
        setIsPanKeyPressed(true)
      }
    }

    function handleKeyUp(event: KeyboardEvent) {
      if (event.code === "Space") {
        setIsPanKeyPressed(false)
      }
    }

    function handleWindowBlur() {
      setIsPanKeyPressed(false)
      resetPanState()
    }

    window.addEventListener("keydown", handleKeyDown)
    window.addEventListener("keyup", handleKeyUp)
    window.addEventListener("blur", handleWindowBlur)

    return () => {
      window.removeEventListener("keydown", handleKeyDown)
      window.removeEventListener("keyup", handleKeyUp)
      window.removeEventListener("blur", handleWindowBlur)
      resetPanState()
    }
  }, [])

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
  }, [nodes])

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

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      const isMetaKey = event.metaKey || event.ctrlKey

      if (isMetaKey && event.key.toLowerCase() === "s") {
        event.preventDefault()

        if (canSave) {
          onSave(JSON.parse(query.serialize()) as Record<string, unknown>)
        }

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
  }, [actions, canSave, historyActions, onSave, query, selectedNodeId])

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

  function commitCanvasWidth(value: string) {
    if (!value) {
      setDraftCanvasWidth(String(stageWidth))
      return
    }

    const parsedWidth = Number(value)
    if (!Number.isFinite(parsedWidth)) {
      setDraftCanvasWidth(String(stageWidth))
      return
    }

    const clampedWidth = clampCanvasWidth(parsedWidth)
    setDraftCanvasWidth(String(clampedWidth))
    onCanvasWidthChange(clampedWidth)
  }

  function handleStageViewportPointerDown(
    event: React.PointerEvent<HTMLDivElement>
  ) {
    const scrollViewport = stageViewportRef.current
    if (!scrollViewport) {
      return
    }

    const target = event.target
    const isStageTarget =
      target instanceof HTMLElement &&
      Boolean(target.closest("[data-canvas-stage='true']"))
    const isPanSurface =
      target instanceof HTMLElement &&
      Boolean(target.closest("[data-pan-surface='true']"))
    const shouldPan =
      event.button === 1 ||
      isPanKeyPressed ||
      (event.button === 0 && isPanSurface && !isStageTarget)

    if (!shouldPan) {
      return
    }

    event.preventDefault()
    event.stopPropagation()

    scrollViewport.setPointerCapture(event.pointerId)
    panStateRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      scrollLeft: scrollViewport.scrollLeft,
      scrollTop: scrollViewport.scrollTop,
    }
    setIsPanning(true)
  }

  function handleStageViewportPointerMove(
    event: React.PointerEvent<HTMLDivElement>
  ) {
    const scrollViewport = stageViewportRef.current
    const panState = panStateRef.current

    if (
      !scrollViewport ||
      !panState ||
      panState.pointerId !== event.pointerId
    ) {
      return
    }

    event.preventDefault()

    scrollViewport.scrollLeft =
      panState.scrollLeft - (event.clientX - panState.startX)
    scrollViewport.scrollTop =
      panState.scrollTop - (event.clientY - panState.startY)
  }

  function handleStageViewportPointerUp(
    event: React.PointerEvent<HTMLDivElement>
  ) {
    const scrollViewport = stageViewportRef.current
    const panState = panStateRef.current

    if (
      !scrollViewport ||
      !panState ||
      panState.pointerId !== event.pointerId
    ) {
      return
    }

    if (scrollViewport.hasPointerCapture(event.pointerId)) {
      scrollViewport.releasePointerCapture(event.pointerId)
    }

    panStateRef.current = null
    setIsPanning(false)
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
          <label className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-background/80 px-3 py-1.5 text-foreground">
            <span className="text-muted-foreground">Width</span>
            <Input
              type="text"
              inputMode="numeric"
              value={draftCanvasWidth}
              onChange={(event) => {
                setDraftCanvasWidth(event.target.value.replace(/\D/g, ""))
              }}
              onBlur={() => commitCanvasWidth(draftCanvasWidth)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  commitCanvasWidth(draftCanvasWidth)
                  event.currentTarget.blur()
                }

                if (event.key === "Escape") {
                  setDraftCanvasWidth(String(stageWidth))
                  event.currentTarget.blur()
                }
              }}
              aria-label="Canvas width in pixels"
              className="h-7 w-18 border-0 bg-transparent px-0 text-right text-xs shadow-none focus-visible:ring-0"
            />
            <span className="text-muted-foreground">px</span>
          </label>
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

        <p className="text-xs text-muted-foreground">
          Hold{" "}
          <kbd className="rounded border border-border/70 bg-background px-1.5 py-0.5 font-mono text-[11px]">
            Space
          </kbd>{" "}
          or drag the empty stage background to pan. Width stays between{" "}
          {minEditorCanvasWidth}px and {maxEditorCanvasWidth}px.
        </p>

        <div
          ref={stageViewportRef}
          onPointerDownCapture={handleStageViewportPointerDown}
          onPointerMove={handleStageViewportPointerMove}
          onPointerUp={handleStageViewportPointerUp}
          onPointerCancel={handleStageViewportPointerUp}
          className={cn(
            "flex-1 overflow-auto rounded-[28px] border border-border/70 bg-muted/30 p-4",
            isPanning
              ? "cursor-grabbing select-none"
              : isPanKeyPressed
                ? "cursor-grab"
                : undefined
          )}
        >
          <div
            data-pan-surface="true"
            className="mx-auto min-h-full w-max px-4 pb-8"
          >
            <div
              className="transition-[height,width] duration-150"
              style={{
                height: stageHeight ? stageHeight * zoom : undefined,
                width: stageWidth * zoom,
              }}
            >
              <div
                ref={stageRef}
                data-canvas-stage="true"
                className="origin-top transition-transform duration-150"
                style={{ transform: `scale(${zoom})`, width: stageWidth }}
              >
                <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
                  <div className="bg-background p-6 sm:p-8">
                    <Frame>
                      <Element
                        is="div"
                        canvas
                        className="min-h-[480px] rounded-2xl border border-border bg-background p-8"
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
