"use client"

import { useEditor } from "@craftjs/core"
import {
  startTransition,
  useCallback,
  useEffect,
  useLayoutEffect,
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
  getLocalizedNodeKind,
  getLocalizedNodeLabel,
  getNodeKind,
  getNodeLabel,
} from "@/entities/block"
import {
  createEditorProjectContent,
  type EditorProjectContent,
  type LogicEvent,
  type SerializedTree,
} from "@/entities/project"
import {
  LogicDesigner,
  type CanvasNodeSummary,
} from "@/features/logic-designer"
import { useTranslations } from "@/shared/i18n"
import { IconButton } from "@/shared/ui"
import {
  pageToolboxEditorId,
  useToolboxEditorContext,
} from "../model/toolbox-editor-context"
import { EditorVisualCanvas } from "./visual-canvas"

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
  projectId: string
  initialContent: EditorProjectContent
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
  const t = useTranslations()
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

  const serializedInitialContent = useMemo(
    () => JSON.stringify(initialContent.page),
    [initialContent.page]
  )
  const serializedInitialProjectContent = useMemo(
    () => JSON.stringify(initialContent),
    [initialContent]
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
        label:
          nodeId === "ROOT"
            ? t.pageCanvas
            : getLocalizedNodeLabel(getNodeLabel(node), t),
        kind: getLocalizedNodeKind(getNodeKind(node), t),
        depth,
      })

      for (const childId of node.data.nodes ?? []) {
        walk(childId, depth + 1)
      }
    }

    walk("ROOT", 0)

    return summaries
  }, [nodes, t])
  useLayoutEffect(() => {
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
        setLogicEvents(initialContent.logic.events)
        setActiveEditorId(pageToolboxEditorId)
      })
    } catch (error) {
      console.error("Failed to load project content into the editor", error)
      lastLoadedContentKeyRef.current = null
      return
    }
  }, [
    actions,
    initialContent.logic.events,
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
            <TabsTrigger value="design">{t.surfaceVisual}</TabsTrigger>
            <TabsTrigger value="workflow">{t.surfaceLogical}</TabsTrigger>
          </TabsList>
        </div>

        {toolbarContainer
          ? createPortal(
              <>
                <IconButton
                  variant="ghost"
                  label={t.undo}
                  tooltipSide="bottom"
                  onClick={() => historyActions.undo?.()}
                >
                  <Icons.undo2 className="size-3.5" />
                </IconButton>
                <IconButton
                  variant="ghost"
                  label={t.redo}
                  tooltipSide="bottom"
                  onClick={() => historyActions.redo?.()}
                >
                  <Icons.redo2 className="size-3.5" />
                </IconButton>
                <Button
                  size="sm"
                  onClick={handleSave}
                  disabled={isSaving || !canSave}
                >
                  <Icons.save className="size-3.5" />
                  {isSaving ? t.saving : t.save}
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
          className="absolute inset-0 m-0 min-h-0 overflow-hidden bg-background data-[state=active]:block"
        >
          <LogicDesigner
            canvasNodes={canvasNodeSummaries}
            events={logicEvents}
            onEventsChange={setLogicEvents}
          />
        </TabsContent>
      </Tabs>
    </div>
  )
}
