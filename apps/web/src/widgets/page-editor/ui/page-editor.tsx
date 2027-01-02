"use client"

import { Editor } from "@craftjs/core"
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react"
import {
  blockResolver,
  defaultEditorCanvasWidth,
  EditorViewportProvider,
  getViewportPresetWidth,
  resolveViewportFromWidth,
  type EditorViewport,
} from "@/entities/block"
import type { EditorProjectContent } from "@/entities/project"
import { BlockActionsScope } from "@/features/block-actions"
import { useTranslations } from "@/shared/i18n"
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarProvider,
  SidebarTrigger,
} from "@workspace/ui/components/sidebar"
import {
  getCraftEditorState,
  type CraftEditorQuery,
  type CraftEditorState,
} from "../model/craft-editor-state"
import {
  pageToolboxEditorId,
  ToolboxEditorProvider,
} from "../model/toolbox-editor-context"
import { EditorContentProvider } from "../model/use-editor-content"
import { EditorCanvas } from "./editor-canvas"
import { SelectedBlockOverlay } from "./selected-block-overlay"
import { Toolbox } from "./toolbox"
import { ToolboxEditorRegistration } from "./toolbox-editor-registration"

type PageEditorProps = {
  projectId: string
  initialContent: EditorProjectContent
  canSave: boolean
  isSaving: boolean
  onSave: (content: Record<string, unknown>) => void
  /** DOM id of an element (e.g. in the app header) to render undo/redo/save into. */
  toolbarPortalId?: string
}

/** The full visual + logic editor for one project's page. */
export function PageEditor({
  projectId,
  initialContent,
  canSave,
  isSaving,
  onSave,
  toolbarPortalId,
}: PageEditorProps) {
  const t = useTranslations()
  const [canvasWidth, setCanvasWidth] = useState(defaultEditorCanvasWidth)
  const [isInspectorOpen, setIsInspectorOpen] = useState(true)
  const viewport = useMemo(
    () => resolveViewportFromWidth(canvasWidth),
    [canvasWidth]
  )
  const craftCanvasStateUpdateRef = useRef<number | null>(null)
  const [craftCanvasState, setCraftCanvasState] = useState<CraftEditorState>({
    nodes: {},
  })

  const handleNodesChange = useCallback((query: CraftEditorQuery) => {
    const nextState = getCraftEditorState(query)

    if (craftCanvasStateUpdateRef.current !== null) {
      window.clearTimeout(craftCanvasStateUpdateRef.current)
    }

    craftCanvasStateUpdateRef.current = window.setTimeout(() => {
      craftCanvasStateUpdateRef.current = null
      setCraftCanvasState(nextState)
    }, 0)
  }, [])

  useEffect(() => {
    return () => {
      if (craftCanvasStateUpdateRef.current !== null) {
        window.clearTimeout(craftCanvasStateUpdateRef.current)
      }
    }
  }, [])

  function handleViewportChange(nextViewport: EditorViewport) {
    setCanvasWidth(getViewportPresetWidth(nextViewport))
  }

  return (
    <ToolboxEditorProvider>
      <Editor
        resolver={blockResolver}
        onRender={SelectedBlockOverlay}
        onNodesChange={handleNodesChange}
      >
        <EditorContentProvider
          projectId={projectId}
          initialContent={initialContent}
        >
          <EditorViewportProvider viewport={viewport}>
            <BlockActionsScope>
              <div className="relative h-full min-h-0 overflow-hidden">
                {/* Keep floating controls in the editor stacking context, below the toolbox. */}
                <div id="editor-block-overlays" />
                <div
                  className={
                    isInspectorOpen ? "h-full md:pr-[22rem]" : "h-full"
                  }
                >
                  <EditorCanvas
                    canSave={canSave}
                    onSave={onSave}
                    isSaving={isSaving}
                    canvasWidth={canvasWidth}
                    toolbarPortalId={toolbarPortalId}
                  />
                </div>
                <ToolboxEditorRegistration
                  editorId={pageToolboxEditorId}
                  label={t.pageCanvas}
                  viewport={viewport}
                  craftEditorState={craftCanvasState}
                />

                <SidebarProvider
                  className="pointer-events-none absolute inset-y-0 right-0 z-40 min-h-0 w-auto bg-transparent"
                  style={{ "--sidebar-width": "22rem" } as CSSProperties}
                  open={isInspectorOpen}
                  onOpenChange={setIsInspectorOpen}
                >
                  <Sidebar
                    side="right"
                    variant="sidebar"
                    collapsible="offcanvas"
                    className="pointer-events-auto top-14 bottom-0 z-30 h-auto"
                  >
                    <SidebarHeader className="flex-row items-center justify-between gap-2 border-b border-sidebar-border px-4">
                      <span className="text-sm font-bold">{t.inspector}</span>
                      <SidebarTrigger aria-label={t.inspector} />
                    </SidebarHeader>
                    <SidebarContent>
                      <Toolbox
                        viewport={viewport}
                        onViewportChange={handleViewportChange}
                      />
                    </SidebarContent>
                  </Sidebar>

                  <SidebarTrigger
                    aria-label={t.inspector}
                    className={`pointer-events-auto absolute top-[9px] right-3 z-40 border bg-card ${isInspectorOpen ? "md:hidden" : ""}`}
                  />
                </SidebarProvider>
              </div>
            </BlockActionsScope>
          </EditorViewportProvider>
        </EditorContentProvider>
      </Editor>
    </ToolboxEditorProvider>
  )
}
