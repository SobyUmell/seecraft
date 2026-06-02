"use client"

import { useEditor } from "@craftjs/core"
import {
  startTransition,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react"
import { createPortal } from "react-dom"
import { Button } from "@workspace/ui/components/button"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@workspace/ui/components/tabs"
import { Icons } from "@workspace/ui/icons"
import {
  createEditorProjectContent,
  normalizeEditorProjectContent,
  type LogicEvent,
  type SerializedTree,
} from "@/src/entities/project/model/editor-content"
import {
  pageToolboxEditorId,
  useToolboxEditorContext,
} from "../model/toolbox-editor-context"
import { getNodeKind, getNodeLabel } from "./editor-node-utils"
import type { CanvasNodeSummary } from "../model/workflow-types"
import { EditorVisualCanvas } from "./editor-visual-canvas"
import { WorkflowDesigner } from "./workflow-designer"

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
  isSaving: boolean
  canSave: boolean
  canvasWidth: number
  toolbarPortalId?: string
}

export function EditorCanvas({
  projectId,
  initialContent,
  onSave,
  isSaving,
  canSave,
  canvasWidth,
  toolbarPortalId,
}: EditorCanvasProps) {
  const { actions, query, selectedNodeId, nodes } = useEditor((state) => {
    const [currentSelectedNodeId] = Array.from(state.events.selected)

    return {
      selectedNodeId: currentSelectedNodeId,
      nodes: state.nodes,
    }
  })
  const stageWidth = canvasWidth
  const lastLoadedContentKeyRef = useRef<string | null>(null)
  const [activeSurface, setActiveSurface] = useState<"design" | "workflow">(
    "design"
  )
  const toolbarContainer =
    toolbarPortalId && typeof document !== "undefined"
      ? document.getElementById(toolbarPortalId)
      : null
  const [logicEvents, setLogicEvents] = useState<LogicEvent[]>([])
  const { activeEditorId, setActiveEditorId } = useToolboxEditorContext()
  const historyActions = actions.history as {
    undo?: () => void
    redo?: () => void
  }

  const normalizedInitialProjectContent = useMemo(() => {
    return normalizeEditorProjectContent(initialContent)
  }, [initialContent])
  const serializedInitialContent = useMemo(
    () => JSON.stringify(normalizedInitialProjectContent.page),
    [normalizedInitialProjectContent.page]
  )
  const serializedInitialProjectContent = useMemo(
    () => JSON.stringify(normalizedInitialProjectContent),
    [normalizedInitialProjectContent]
  )
  const canvasNodeSummaries = useMemo<CanvasNodeSummary[]>(() => {
    const summaries: CanvasNodeSummary[] = []

    function walk(nodeId: string, depth: number) {
      const node = nodes[nodeId]
      if (!node) {
        return
      }

      summaries.push({
        id: nodeId,
        label: nodeId === "ROOT" ? "Page canvas" : getNodeLabel(node),
        kind: getNodeKind(node),
        depth,
      })

      for (const childId of node.data.nodes ?? []) {
        walk(childId, depth + 1)
      }
    }

    walk("ROOT", 0)

    return summaries
  }, [nodes])
  useEffect(() => {
    if (!projectId || !serializedInitialContent) {
      return
    }

    const nextLoadedContentKey = `${projectId}:${serializedInitialProjectContent}`
    if (lastLoadedContentKeyRef.current === nextLoadedContentKey) {
      return
    }

    try {
      lastLoadedContentKeyRef.current = nextLoadedContentKey
      actions.deserialize(serializedInitialContent)
      startTransition(() => {
        setLogicEvents(normalizedInitialProjectContent.logic.events)
        setActiveEditorId(pageToolboxEditorId)
      })
    } catch {
      lastLoadedContentKeyRef.current = null
      return
    }
  }, [
    actions,
    normalizedInitialProjectContent.logic.events,
    projectId,
    serializedInitialContent,
    serializedInitialProjectContent,
    setActiveEditorId,
  ])

  const serializeContent = useCallback(() => {
    const page = JSON.parse(query.serialize()) as SerializedTree
    const pageNodeIds = new Set(Object.keys(page))
    const events = logicEvents.filter((event) =>
      pageNodeIds.has(event.sourceNodeId)
    )

    return createEditorProjectContent(page, { events }) as unknown as Record<
      string,
      unknown
    >
  }, [logicEvents, query])

  function handleSave() {
    if (!canSave) {
      return
    }

    onSave(serializeContent())
  }

  const handleSelectPage = useCallback(() => {
    setActiveEditorId(pageToolboxEditorId)
  }, [setActiveEditorId])

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      const isMetaKey = event.metaKey || event.ctrlKey

      if (isMetaKey && event.key.toLowerCase() === "s") {
        event.preventDefault()

        if (canSave) {
          onSave(serializeContent())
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
        activeEditorId === pageToolboxEditorId &&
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
  }, [
    actions,
    activeEditorId,
    canSave,
    historyActions,
    onSave,
    selectedNodeId,
    serializeContent,
  ])

  function handleSurfaceChange(value: string) {
    if (value === "design" || value === "workflow") {
      setActiveSurface(value)
    }
  }

  return (
    <div className="h-full min-h-0 overflow-hidden bg-background">
      <Tabs
        value={activeSurface}
        onValueChange={handleSurfaceChange}
        className="relative h-full min-h-0 overflow-hidden"
      >
        <div className="fixed top-[96px] left-1/2 z-30 flex -translate-x-1/2 flex-wrap items-center justify-center gap-2 rounded-2xl border border-border/70 bg-background/90 p-2 shadow-lg backdrop-blur">
          <TabsList>
            <TabsTrigger value="design">Visual</TabsTrigger>
            <TabsTrigger value="workflow">Logical</TabsTrigger>
          </TabsList>
        </div>

        {toolbarContainer
          ? createPortal(
              <>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => historyActions.undo?.()}
                >
                  <Icons.undo2 className="size-3.5" />
                  Undo
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => historyActions.redo?.()}
                >
                  <Icons.redo2 className="size-3.5" />
                  Redo
                </Button>
                <Button
                  size="sm"
                  onClick={handleSave}
                  disabled={isSaving || !canSave}
                >
                  <Icons.save className="size-3.5" />
                  {isSaving ? "Saving..." : "Save"}
                </Button>
              </>,
              toolbarContainer
            )
          : null}

        <TabsContent
          value="design"
          className="absolute inset-0 m-0 min-h-0 overflow-hidden data-[state=active]:block"
        >
          <EditorVisualCanvas
            stageWidth={stageWidth}
            onSelectPage={handleSelectPage}
          />
        </TabsContent>

        <TabsContent
          value="workflow"
          className="absolute inset-0 m-0 min-h-0 overflow-hidden bg-muted/30 data-[state=active]:block"
        >
          <WorkflowDesigner
            canvasNodes={canvasNodeSummaries}
            events={logicEvents}
            onEventsChange={setLogicEvents}
          />
        </TabsContent>
      </Tabs>
    </div>
  )
}
