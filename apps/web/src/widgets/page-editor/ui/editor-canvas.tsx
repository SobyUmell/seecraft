"use client"

import { useEditor } from "@craftjs/core"
import { useCallback, useState } from "react"
import { createPortal } from "react-dom"
import { Button } from "@workspace/ui/components/button"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@workspace/ui/components/tabs"
import { Icons } from "@workspace/ui/icons"
import { type EditorProjectContent } from "@/entities/project"
import { LogicDesigner } from "@/features/logic-designer"
import { useTranslations } from "@/shared/i18n"
import { IconButton } from "@/shared/ui"
import {
  pageToolboxEditorId,
  useToolboxEditorContext,
} from "../model/toolbox-editor-context"
import { EditorVisualCanvas } from "./visual-canvas"
import { useEditorContent } from "../model/use-editor-content"
import { useEditorKeyboard } from "../model/use-editor-keyboard"
import { useEditorSelection } from "../model/use-editor-selection"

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
  const stageWidth = canvasWidth
  const [activeSurface, setActiveSurface] = useState<"design" | "workflow">(
    "design"
  )
  const toolbarContainer =
    toolbarPortalId && typeof document !== "undefined"
      ? document.getElementById(toolbarPortalId)
      : null

  const { actions } = useEditor()
  const historyActions = actions.history
  const { setActiveEditorId } = useToolboxEditorContext()
  const { selectedNodeId, canvasNodeSummaries } = useEditorSelection()
  const { logicEvents, setLogicEvents, serializeContent } = useEditorContent(
    projectId,
    initialContent
  )
  const handleSave = useCallback(() => {
    if (canSave) onSave(serializeContent())
  }, [canSave, onSave, serializeContent])
  useEditorKeyboard(selectedNodeId, handleSave)
  const handleSelectPage = useCallback(() => {
    setActiveEditorId(pageToolboxEditorId)
  }, [setActiveEditorId])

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
