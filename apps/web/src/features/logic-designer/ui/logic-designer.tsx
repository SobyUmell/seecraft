"use client"

import {
  Background,
  Controls,
  Handle,
  MiniMap,
  Position,
  ReactFlow,
  applyNodeChanges,
  type Edge,
  type Node,
  type NodeChange,
  type NodeProps,
  type OnNodeDrag,
} from "@xyflow/react"
import "@xyflow/react/dist/style.css"
import { useCallback, useEffect, useMemo, useState } from "react"
import type { FlowPosition, LogicEvent } from "@/entities/project"
import { useTranslations } from "@/shared/i18n"
import { Field, IconButton, NativeSelect } from "@/shared/ui"
import { Button } from "@workspace/ui/components/button"
import { Icons } from "@workspace/ui/icons"
import type { CanvasNodeSummary, WorkflowContextMenu } from "../model/types"

type LogicDesignerProps = {
  canvasNodes: CanvasNodeSummary[]
  events: LogicEvent[]
  onEventsChange: (events: LogicEvent[]) => void
}

type ActionNodeData = {
  node: CanvasNodeSummary
  onAddEvent: (nodeId: string) => void
  onOpenMenu: (request: WorkflowContextMenu) => void
}

type EventNodeData = {
  event: LogicEvent
  onDelete: (eventId: string) => void
  onUpdate: (eventId: string, patch: Partial<LogicEvent>) => void
}

type WorkflowNode =
  | Node<ActionNodeData, "action">
  | Node<EventNodeData, "event">

const actionNodeWidth = 220
const actionNodeHeight = 92
const eventNodeWidth = 300
const eventNodeHeight = 176
const canvasPadding = 48
const eventColumnX = 440

function createEventId() {
  return `event-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

function getActionNodePosition(node: CanvasNodeSummary, index: number) {
  return {
    x: canvasPadding + node.depth * 48,
    y: canvasPadding + index * 132,
  }
}

function getFallbackEventPosition(
  sourcePosition: FlowPosition,
  eventIndex: number
) {
  return {
    x: eventColumnX,
    y: sourcePosition.y + eventIndex * 24,
  }
}

function positionsEqual(first: FlowPosition, second: FlowPosition) {
  return first.x === second.x && first.y === second.y
}

function ActionNodeCard({ data }: NodeProps<Node<ActionNodeData, "action">>) {
  const t = useTranslations()
  const { node, onAddEvent, onOpenMenu } = data

  return (
    <div
      className="grid rounded-2xl border-2 border-dashed border-foreground/35 bg-background/85 px-4 py-3 text-foreground shadow-sm backdrop-blur"
      style={{
        width: actionNodeWidth,
        minHeight: actionNodeHeight,
      }}
      onContextMenu={(event) => {
        event.preventDefault()
        onOpenMenu({
          nodeId: node.id,
          x: event.clientX,
          y: event.clientY,
        })
      }}
    >
      <Handle type="source" position={Position.Right} />
      <div className="text-[10px] tracking-[0.18em] text-muted-foreground uppercase">
        {t.workflowEndpoint(node.kind)}
      </div>
      <div className="mt-1 flex items-center justify-between gap-2">
        <span className="truncate text-sm font-semibold">{node.label}</span>
        <IconButton
          type="button"
          variant="outline"
          label={t.workflowAddEvent}
          className="nodrag shrink-0"
          onClick={() => onAddEvent(node.id)}
        >
          <Icons.plus className="size-3.5" />
        </IconButton>
      </div>
    </div>
  )
}

function EventNodeCard({ data }: NodeProps<Node<EventNodeData, "event">>) {
  const t = useTranslations()
  const { event, onDelete, onUpdate } = data

  return (
    <div
      className="grid gap-3 rounded-3xl border border-border bg-card p-4 shadow-xl"
      style={{
        width: eventNodeWidth,
        minHeight: eventNodeHeight,
      }}
    >
      <Handle type="target" position={Position.Left} />
      <div className="flex cursor-grab items-center justify-between gap-2 rounded-2xl bg-muted/50 py-1.5 pr-1.5 pl-3 active:cursor-grabbing">
        <div className="text-sm font-semibold text-foreground">
          {t.workflowClickLogic}
        </div>
        <IconButton
          type="button"
          variant="ghost"
          label={t.workflowRemoveEvent}
          className="nodrag text-muted-foreground hover:text-destructive"
          onClick={() => onDelete(event.id)}
        >
          <Icons.trash2 className="size-3.5" />
        </IconButton>
      </div>

      <Field label={t.workflowEvent}>
        <NativeSelect
          value={event.eventType}
          onChange={() => onUpdate(event.id, { eventType: "click" })}
        >
          <option value="click">{t.workflowClick}</option>
        </NativeSelect>
      </Field>
    </div>
  )
}

const nodeTypes = {
  action: ActionNodeCard,
  event: EventNodeCard,
}

export function LogicDesigner({
  canvasNodes,
  events,
  onEventsChange,
}: LogicDesignerProps) {
  const t = useTranslations()
  const [contextMenu, setContextMenu] = useState<WorkflowContextMenu | null>(
    null
  )
  const actionPositions = useMemo(() => {
    return new Map(
      canvasNodes.map((node, index) => [
        node.id,
        getActionNodePosition(node, index),
      ])
    )
  }, [canvasNodes])
  const positionedEvents = useMemo(() => {
    const sourceCounts = new Map<string, number>()

    return events.map((event) => {
      const sourcePosition = actionPositions.get(event.sourceNodeId) ?? {
        x: canvasPadding,
        y: canvasPadding,
      }
      const sourceIndex = sourceCounts.get(event.sourceNodeId) ?? 0
      sourceCounts.set(event.sourceNodeId, sourceIndex + 1)

      return {
        event,
        sourcePosition,
        position:
          event.position ??
          getFallbackEventPosition(sourcePosition, sourceIndex),
      }
    })
  }, [actionPositions, events])
  const updateEvent = useCallback(
    (eventId: string, patch: Partial<LogicEvent>) => {
      onEventsChange(
        events.map((event) =>
          event.id === eventId ? { ...event, ...patch } : event
        )
      )
    },
    [events, onEventsChange]
  )
  const deleteEvent = useCallback(
    (eventId: string) => {
      onEventsChange(events.filter((event) => event.id !== eventId))
    },
    [events, onEventsChange]
  )
  const addEvent = useCallback(
    (sourceNodeId: string) => {
      const sourcePosition = actionPositions.get(sourceNodeId) ?? {
        x: canvasPadding,
        y: canvasPadding,
      }
      const sourceEventCount = events.filter(
        (event) => event.sourceNodeId === sourceNodeId
      ).length

      onEventsChange([
        ...events,
        {
          id: createEventId(),
          sourceNodeId,
          eventType: "click",
          position: getFallbackEventPosition(sourcePosition, sourceEventCount),
        },
      ])
      setContextMenu(null)
    },
    [actionPositions, events, onEventsChange]
  )
  const initialNodes = useMemo<WorkflowNode[]>(() => {
    return [
      ...canvasNodes.map<WorkflowNode>((node, index) => ({
        id: `action:${node.id}`,
        type: "action",
        position: getActionNodePosition(node, index),
        data: { node, onAddEvent: addEvent, onOpenMenu: setContextMenu },
        draggable: false,
      })),
      ...positionedEvents.map<WorkflowNode>(({ event, position }) => ({
        id: `event:${event.id}`,
        type: "event",
        position,
        data: { event, onDelete: deleteEvent, onUpdate: updateEvent },
      })),
    ]
  }, [addEvent, canvasNodes, deleteEvent, positionedEvents, updateEvent])
  const edges = useMemo<Edge[]>(() => {
    return events.map((event) => ({
      id: `edge:${event.id}`,
      source: `action:${event.sourceNodeId}`,
      target: `event:${event.id}`,
      animated: true,
      style: { strokeWidth: 2 },
    }))
  }, [events])
  const [nodes, setNodes] = useState<WorkflowNode[]>(initialNodes)

  useEffect(() => {
    setNodes(initialNodes)
  }, [initialNodes])

  const handleNodesChange = useCallback(
    (changes: NodeChange<WorkflowNode>[]) => {
      setNodes((currentNodes) => applyNodeChanges(changes, currentNodes))
    },
    []
  )

  const handleNodeDragStop = useCallback<OnNodeDrag<WorkflowNode>>(
    (_, node) => {
      if (node.type !== "event") {
        return
      }

      const eventId = node.id.replace(/^event:/, "")
      onEventsChange(
        events.map((event) => {
          if (
            event.id !== eventId ||
            positionsEqual(event.position, node.position)
          ) {
            return event
          }

          return { ...event, position: node.position }
        })
      )
    },
    [events, onEventsChange]
  )

  return (
    <div className="relative h-full min-h-0 overflow-hidden rounded-[28px] border border-border/70 bg-background">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        onNodesChange={handleNodesChange}
        onNodeDragStop={handleNodeDragStop}
        onPaneClick={() => setContextMenu(null)}
        fitView
        fitViewOptions={{ padding: 0.2 }}
        minZoom={0.25}
        maxZoom={1.8}
        defaultViewport={{ x: 0, y: 0, zoom: 0.9 }}
        className="h-full w-full bg-[radial-gradient(circle_at_1px_1px,hsl(var(--border))_1px,transparent_0)] [background-size:24px_24px]"
      >
        <Background gap={24} size={0.5} />
        <MiniMap pannable zoomable />
        <Controls />
      </ReactFlow>

      {contextMenu ? (
        <div
          className="fixed z-50 grid gap-2 rounded-2xl border border-border bg-card p-2 shadow-xl"
          style={{
            left: contextMenu.x,
            top: contextMenu.y,
          }}
        >
          <Button
            type="button"
            size="sm"
            variant="ghost"
            onClick={() => addEvent(contextMenu.nodeId)}
          >
            {t.workflowAddClickEvent}
          </Button>
        </div>
      ) : null}
    </div>
  )
}
