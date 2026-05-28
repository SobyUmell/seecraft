"use client"

import { useCallback, useMemo, useState } from "react"
import { MarkerType, type Edge, type Node } from "@xyflow/react"
import {
  type LogicEvent,
  type PopupDefinition,
} from "@/src/entities/project/model/editor-content"
import type {
  CanvasNodeSummary,
  WorkflowContextMenu,
} from "./workflow-types"

type UseWorkflowDesignerParams = {
  canvasNodes: CanvasNodeSummary[]
  events: LogicEvent[]
  onEventsChange: (events: LogicEvent[]) => void
  popups: PopupDefinition[]
}

function createEventId() {
  return `event-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

function getActionNodePosition(node: CanvasNodeSummary, index: number) {
  return {
    x: 40 + node.depth * 220,
    y: 60 + index * 112,
  }
}

export function useWorkflowDesigner({
  canvasNodes,
  events,
  onEventsChange,
  popups,
}: UseWorkflowDesignerParams) {
  const [contextMenu, setContextMenu] = useState<WorkflowContextMenu | null>(
    null
  )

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

  const actionPositions = useMemo(() => {
    return new Map(
      canvasNodes.map((node, index) => [
        node.id,
        getActionNodePosition(node, index),
      ])
    )
  }, [canvasNodes])

  const logicNodes = useMemo<Node[]>(() => {
    const actionNodes: Node[] = canvasNodes.map((node, index) => ({
      id: `action-${node.id}`,
      type: "action",
      position: getActionNodePosition(node, index),
      draggable: false,
      data: {
        nodeId: node.id,
        label: node.label,
        kind: node.kind,
      },
    }))

    const eventNodes: Node[] = events.map((event, index) => {
      const fallbackPosition = actionPositions.get(event.sourceNodeId) ?? {
        x: 40,
        y: 60 + index * 112,
      }

      return {
        id: event.id,
        type: "event",
        position: event.position ?? {
          x: fallbackPosition.x + 300,
          y: fallbackPosition.y,
        },
        data: {
          event,
          popups,
          onUpdate: updateEvent,
          onDelete: deleteEvent,
        },
      }
    })

    return [...actionNodes, ...eventNodes]
  }, [actionPositions, canvasNodes, deleteEvent, events, popups, updateEvent])

  const logicEdges = useMemo<Edge[]>(() => {
    return events.map((event) => ({
      id: `edge-${event.sourceNodeId}-${event.id}`,
      source: `action-${event.sourceNodeId}`,
      target: event.id,
      type: "smoothstep",
      animated: true,
      markerEnd: { type: MarkerType.ArrowClosed },
    }))
  }, [events])

  function addEvent(sourceNodeId: string) {
    const sourcePosition = actionPositions.get(sourceNodeId) ?? { x: 40, y: 60 }

    onEventsChange([
      ...events,
      {
        id: createEventId(),
        sourceNodeId,
        eventType: "click",
        actionType: "showPopup",
        popupId: popups[0]?.id,
        position: {
          x: sourcePosition.x + 300,
          y: sourcePosition.y,
        },
      },
    ])
    setContextMenu(null)
  }

  function persistLogicNodePosition(node: Node) {
    if (!events.some((event) => event.id === node.id)) {
      return
    }

    onEventsChange(
      events.map((event) =>
        event.id === node.id ? { ...event, position: node.position } : event
      )
    )
  }

  return {
    contextMenu,
    setContextMenu,
    logicNodes,
    logicEdges,
    addEvent,
    persistLogicNodePosition,
  }
}
