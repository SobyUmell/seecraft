"use client"

import { Background, Controls, MiniMap, ReactFlow } from "@xyflow/react"
import { Button } from "@workspace/ui/components/button"
import type {
  LogicEvent,
  PopupDefinition,
} from "@/src/entities/project/model/editor-content"
import type { CanvasNodeSummary } from "../model/workflow-types"
import { useWorkflowDesigner } from "../model/use-workflow-designer"
import { workflowNodeTypes } from "./workflow-flow-nodes"

type WorkflowDesignerProps = {
  canvasNodes: CanvasNodeSummary[]
  events: LogicEvent[]
  onEventsChange: (events: LogicEvent[]) => void
  popups: PopupDefinition[]
}

export function WorkflowDesigner({
  canvasNodes,
  events,
  onEventsChange,
  popups,
}: WorkflowDesignerProps) {
  const workflow = useWorkflowDesigner({
    canvasNodes,
    events,
    onEventsChange,
    popups,
  })

  return (
    <div className="relative h-full min-h-[620px] overflow-hidden rounded-[28px] border border-border/70 bg-muted/30">
      <ReactFlow
        nodes={workflow.logicNodes}
        edges={workflow.logicEdges}
        nodeTypes={workflowNodeTypes}
        onNodeDragStop={(_, node) => workflow.persistLogicNodePosition(node)}
        onPaneClick={() => workflow.setContextMenu(null)}
        onNodeContextMenu={(event, node) => {
          if (node.type !== "action") {
            return
          }

          event.preventDefault()
          workflow.setContextMenu({
            nodeId: String(node.data.nodeId),
            x: event.clientX,
            y: event.clientY,
          })
        }}
        fitView
      >
        <Background />
        <Controls />
        <MiniMap pannable zoomable />
      </ReactFlow>
      {workflow.contextMenu ? (
        <div
          className="fixed z-50 grid gap-2 rounded-2xl border border-border bg-card p-2 shadow-xl"
          style={{
            left: workflow.contextMenu.x,
            top: workflow.contextMenu.y,
          }}
        >
          <Button
            type="button"
            size="sm"
            variant="ghost"
            onClick={() => workflow.addEvent(workflow.contextMenu?.nodeId ?? "")}
          >
            Add click event
          </Button>
        </div>
      ) : null}
    </div>
  )
}
