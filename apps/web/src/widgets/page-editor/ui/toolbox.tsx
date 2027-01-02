"use client"

import { SectionLibrary } from "./section-library"
import { useState } from "react"
import type { EditorViewport } from "@/entities/block"
import { BlockInsertPanel } from "@/features/block-insert"
import { BlockStyleInspector } from "@/features/block-style"
import { useTranslations } from "@/shared/i18n"
import { Card, CardContent } from "@workspace/ui/components/card"
import { Tabs } from "@workspace/ui/components/tabs"
import { useToolboxEditorContext } from "../model/toolbox-editor-context"
import { ToolboxHeader } from "./toolbox-header"

type ToolboxProps = {
  viewport: EditorViewport
  onViewportChange: (viewport: EditorViewport) => void
}

type EditorPanel = "insert" | "sections" | "style"

export function Toolbox({ viewport, onViewportChange }: ToolboxProps) {
  const t = useTranslations()
  const [activePanel, setActivePanel] = useState<EditorPanel>("insert")
  const { activeEditor: editor } = useToolboxEditorContext()

  function handlePanelChange(value: string) {
    if (value === "sections" || value === "insert" || value === "style") {
      setActivePanel(value)
    }
  }

  return (
    <Card className="h-full min-h-0 overflow-hidden rounded-none border-none shadow-none">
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
              <BlockInsertPanel
                connectors={editor.connectors}
                onInsert={editor.insertComponent}
              />
            ) : (
              <p className="text-xs leading-5 text-muted-foreground">
                {t.toolboxSelectCanvas}
              </p>
            )
          ) : null}

          {activePanel === "sections" && <SectionLibrary />}
          {activePanel === "style" ? (
            <BlockStyleInspector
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
