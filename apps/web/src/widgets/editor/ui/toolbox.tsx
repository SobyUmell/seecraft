"use client"

import { useState } from "react"
import { Card, CardContent } from "@workspace/ui/components/card"
import { Tabs, TabsContent } from "@workspace/ui/components/tabs"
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
  const [activePanel, setActivePanel] = useState<EditorPanel>("insert")
  const { activeEditor: editor } = useToolboxEditorContext()

  function handlePanelChange(value: string) {
    if (value === "insert" || value === "style") {
      setActivePanel(value)
    }
  }

  return (
    <Card className="h-full overflow-hidden">
      <Tabs
        value={activePanel}
        onValueChange={handlePanelChange}
        className="h-full gap-0"
      >
        <ToolboxHeader
          viewport={viewport}
          totalNodes={editor?.totalNodes ?? 0}
          sectionCount={editor?.sectionCount ?? 0}
          hasSelection={Boolean(editor?.selectedNodeId)}
          onViewportChange={onViewportChange}
        />

        <CardContent className="h-[calc(100%-250px)] overflow-y-auto p-4">
          <TabsContent value="insert" className="mt-0 block">
            {editor ? (
              <ToolboxInsertPanel
                connectors={editor.connectors}
                onInsert={editor.insertComponent}
              />
            ) : (
              <p className="text-xs leading-5 text-muted-foreground">
                Select a canvas to add components.
              </p>
            )}
          </TabsContent>

          <TabsContent value="style" className="mt-0 block">
            <ToolboxStyleInspector
              selectedNodeId={editor?.selectedNodeId}
              selectedNode={editor?.selectedNode ?? null}
              selectedProps={editor?.selectedProps}
              selectedType={editor?.selectedType}
              viewport={viewport}
              onUpdateSelectedProp={(key, value) =>
                editor?.updateSelectedProp(key, value)
              }
              onClearViewportOverrides={() =>
                editor?.clearViewportOverrides()
              }
            />
          </TabsContent>
        </CardContent>
      </Tabs>
    </Card>
  )
}
