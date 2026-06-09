"use client"

import { useState } from "react"
import { useTranslations } from "@/src/shared/i18n/i18n-provider"
import { Card, CardContent } from "@workspace/ui/components/card"
import { Tabs } from "@workspace/ui/components/tabs"
import { useToolboxEditorContext } from "../model/toolbox-editor-context"
import { ToolboxHeader } from "./toolbox-header"
import { ToolboxInsertPanel } from "./toolbox-insert-panel"
import { ToolboxStyleInspector } from "./toolbox-style-inspector"
import type { EditorViewport } from "./editor-responsive"

type ToolboxProps = {
  viewport: EditorViewport
  onViewportChange: (viewport: EditorViewport) => void
}

type EditorPanel = "insert" | "style"

export function Toolbox({ viewport, onViewportChange }: ToolboxProps) {
  const t = useTranslations()
  const [activePanel, setActivePanel] = useState<EditorPanel>("insert")
  const { activeEditor: editor } = useToolboxEditorContext()

  function handlePanelChange(value: string) {
    if (value === "insert" || value === "style") {
      setActivePanel(value)
    }
  }

  return (
    <Card className="h-full min-h-0 overflow-hidden">
      <Tabs
        value={activePanel}
        onValueChange={handlePanelChange}
        className="flex h-full min-h-0 flex-col gap-0"
      >
        <ToolboxHeader
          viewport={viewport}
          onViewportChange={onViewportChange}
        />

        <CardContent className="min-h-0 flex-1 overflow-y-auto p-4">
          {activePanel === "insert" ? (
            editor ? (
              <ToolboxInsertPanel
                connectors={editor.connectors}
                onInsert={editor.insertComponent}
              />
            ) : (
              <p className="text-xs leading-5 text-muted-foreground">
                {t.toolboxSelectCanvas}
              </p>
            )
          ) : null}

          {activePanel === "style" ? (
            <ToolboxStyleInspector
              selectedNodeId={editor?.selectedNodeId}
              selectedNode={editor?.selectedNode ?? null}
              selectedProps={editor?.selectedProps}
              selectedType={editor?.selectedType}
              viewport={viewport}
              onUpdateSelectedProp={(key, value) =>
                editor?.updateSelectedProp(key, value)
              }
              onClearViewportOverrides={() => editor?.clearViewportOverrides()}
            />
          ) : null}
        </CardContent>
      </Tabs>
    </Card>
  )
}
