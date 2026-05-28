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
import { Button } from "@workspace/ui/components/button"
import { Card, CardContent, CardHeader } from "@workspace/ui/components/card"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@workspace/ui/components/tabs"
import { Icons } from "@workspace/ui/icons"
import {
  createEditorProjectContent,
  createPopupDefinition,
  type FlowPosition,
  normalizeEditorProjectContent,
  type LogicEvent,
  type PopupDefinition,
  type PopupFrame,
  type SerializedTree,
} from "@/src/entities/project/model/editor-content"
import {
  getPopupToolboxEditorId,
  pageToolboxEditorId,
  useToolboxEditorContext,
} from "../model/toolbox-editor-context"
import { getNodeKind, getNodeLabel } from "./editor-node-utils"
import type { EditorViewport } from "./editor-responsive"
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
  onPreview: (content: Record<string, unknown>) => void
  isSaving: boolean
  canSave: boolean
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
  canvasWidth,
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
  const lastLoadedContentKeyRef = useRef<string | null>(null)
  const [activeSurface, setActiveSurface] = useState<"design" | "workflow">(
    "design"
  )
  const [logicEvents, setLogicEvents] = useState<LogicEvent[]>([])
  const [popups, setPopups] = useState<PopupDefinition[]>([])
  const [selectedPopupId, setSelectedPopupId] = useState<string | null>(null)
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
        setPopups(normalizedInitialProjectContent.popups)
        setSelectedPopupId(null)
        setActiveEditorId(pageToolboxEditorId)
      })
    } catch {
      lastLoadedContentKeyRef.current = null
      return
    }
  }, [
    actions,
    normalizedInitialProjectContent.logic.events,
    normalizedInitialProjectContent.popups,
    projectId,
    serializedInitialContent,
    serializedInitialProjectContent,
    setActiveEditorId,
  ])

  const serializeContent = useCallback(() => {
    const page = JSON.parse(query.serialize()) as SerializedTree
    const pageNodeIds = new Set(Object.keys(page))
    const popupIds = new Set(popups.map((popup) => popup.id))
    const events = logicEvents
      .filter((event) => pageNodeIds.has(event.sourceNodeId))
      .map((event) => ({
        ...event,
        popupId:
          event.popupId && popupIds.has(event.popupId)
            ? event.popupId
            : undefined,
      }))

    return createEditorProjectContent(
      page,
      { events },
      popups
    ) as unknown as Record<string, unknown>
  }, [logicEvents, popups, query])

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

  const handleCreatePopup = useCallback(() => {
    const popup = createPopupDefinition(popups.length + 1)

    setPopups((currentPopups) => [...currentPopups, popup])
    setSelectedPopupId(popup.id)
    setActiveEditorId(getPopupToolboxEditorId(popup.id))
    setActiveSurface("design")
  }, [popups.length, setActiveEditorId])

  const handleSelectPage = useCallback(() => {
    setSelectedPopupId(null)
    setActiveEditorId(pageToolboxEditorId)
  }, [setActiveEditorId])

  const handleSelectPopup = useCallback(
    (popupId: string | null) => {
      setSelectedPopupId(popupId)
      setActiveEditorId(
        popupId ? getPopupToolboxEditorId(popupId) : pageToolboxEditorId
      )
    },
    [setActiveEditorId]
  )

  const updatePopup = useCallback(
    (popupId: string, patch: Partial<PopupDefinition>) => {
      setPopups((currentPopups) =>
        currentPopups.map((popup) =>
          popup.id === popupId ? { ...popup, ...patch } : popup
        )
      )
    },
    []
  )

  const updatePopupFrame = useCallback(
    (popupId: string, key: keyof PopupFrame, value: number | string) => {
      setPopups((currentPopups) =>
        currentPopups.map((popup) =>
          popup.id === popupId && popup.frame[key] !== value
            ? { ...popup, frame: { ...popup.frame, [key]: value } }
            : popup
        )
      )
    },
    []
  )

  const updatePopupContent = useCallback(
    (popupId: string, content: SerializedTree) => {
      setPopups((currentPopups) =>
        currentPopups.map((popup) => {
          if (popup.id !== popupId) {
            return popup
          }

          if (JSON.stringify(popup.content) === JSON.stringify(content)) {
            return popup
          }

          return { ...popup, content }
        })
      )
    },
    []
  )

  const updatePopupPosition = useCallback(
    (popupId: string, position: FlowPosition) => {
      setPopups((currentPopups) =>
        currentPopups.map((popup) => {
          if (
            popup.id !== popupId ||
            (popup.flowPosition.x === position.x &&
              popup.flowPosition.y === position.y)
          ) {
            return popup
          }

          return { ...popup, flowPosition: position }
        })
      )
    },
    []
  )

  const deletePopup = useCallback(
    (popupId: string) => {
      setPopups((currentPopups) =>
        currentPopups.filter((popup) => popup.id !== popupId)
      )
      setLogicEvents((currentEvents) =>
        currentEvents.map((event) =>
          event.popupId === popupId ? { ...event, popupId: undefined } : event
        )
      )
      if (selectedPopupId === popupId) {
        setSelectedPopupId(null)
        setActiveEditorId(pageToolboxEditorId)
      }
    },
    [selectedPopupId, setActiveEditorId]
  )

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
    <Card className="h-full min-h-[520px] overflow-hidden border-border bg-card">
      <CardHeader className="gap-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-2">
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
              variant="outline"
              onClick={handlePreview}
              disabled={!canSave}
            >
              <Icons.eye className="size-3.5" />
              Preview
            </Button>
            <Button
              size="sm"
              onClick={handleSave}
              disabled={isSaving || !canSave}
            >
              <Icons.save className="size-3.5" />
              {isSaving ? "Saving..." : "Save"}
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="flex h-[calc(100%-164px)] flex-col overflow-hidden p-4">
        <Tabs
          value={activeSurface}
          onValueChange={handleSurfaceChange}
          className="min-h-0 flex-1 overflow-hidden"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border/70 bg-background/75 p-2 shadow-sm">
            <TabsList>
              <TabsTrigger value="design">Visual</TabsTrigger>
              <TabsTrigger value="workflow">Logical</TabsTrigger>
            </TabsList>
            <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
              <span className="rounded-full border border-border/70 bg-background/80 px-3 py-1.5">
                {logicEvents.length} events
              </span>
              <span className="rounded-full border border-border/70 bg-background/80 px-3 py-1.5">
                {popups.length} popups
              </span>
            </div>
          </div>

          <TabsContent
            value="design"
            className="min-h-0 flex-1 overflow-hidden rounded-[28px] border border-border/70 bg-muted/30"
          >
            <div className="flex h-full min-h-0 flex-col overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/70 bg-background/75 p-3">
                <div>
                  <div className="text-sm font-semibold text-foreground">
                    Visual workspace
                  </div>
                  <p className="text-xs leading-5 text-muted-foreground">
                    Arrange the page canvas and popup canvases in one space.
                  </p>
                </div>
                <Button type="button" size="sm" onClick={handleCreatePopup}>
                  Create popup
                </Button>
              </div>
              <div className="min-h-0 flex-1">
                <EditorVisualCanvas
                  stageWidth={stageWidth}
                  popups={popups}
                  selectedPopupId={selectedPopupId}
                  viewport={viewport}
                  onSelectPage={handleSelectPage}
                  onSelectPopup={handleSelectPopup}
                  onUpdatePopup={updatePopup}
                  onUpdatePopupFrame={updatePopupFrame}
                  onUpdatePopupContent={updatePopupContent}
                  onUpdatePopupPosition={updatePopupPosition}
                  onDeletePopup={deletePopup}
                />
              </div>
            </div>
          </TabsContent>

          <TabsContent
            value="workflow"
            className="min-h-0 flex-1 overflow-auto"
          >
            <WorkflowDesigner
              canvasNodes={canvasNodeSummaries}
              events={logicEvents}
              onEventsChange={setLogicEvents}
              popups={popups}
            />
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}
