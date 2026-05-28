"use client"

import {
  useCallback,
  useMemo,
  useRef,
  useState,
  type PointerEvent,
} from "react"
import { Button } from "@workspace/ui/components/button"
import type {
  FlowPosition,
  LogicEvent,
  PopupDefinition,
} from "@/src/entities/project/model/editor-content"
import type {
  CanvasNodeSummary,
  WorkflowContextMenu,
} from "../model/workflow-types"
import { Field, NativeSelect } from "./editor-form-controls"

type WorkflowDesignerProps = {
  canvasNodes: CanvasNodeSummary[]
  events: LogicEvent[]
  onEventsChange: (events: LogicEvent[]) => void
  popups: PopupDefinition[]
}

type DragState = {
  pointerId: number
  eventId: string
  startClientX: number
  startClientY: number
  startPosition: FlowPosition
}

const actionNodeWidth = 220
const actionNodeHeight = 92
const eventNodeWidth = 300
const eventNodeHeight = 262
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

function ActionNodeCard({
  node,
  position,
  onAddEvent,
  onOpenMenu,
}: {
  node: CanvasNodeSummary
  position: FlowPosition
  onAddEvent: (nodeId: string) => void
  onOpenMenu: (request: WorkflowContextMenu) => void
}) {
  return (
    <div
      className="absolute grid rounded-2xl border-2 border-dashed border-foreground/35 bg-background/85 px-4 py-3 text-foreground shadow-sm backdrop-blur"
      style={{
        left: position.x,
        top: position.y,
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
      <div className="text-[10px] tracking-[0.18em] text-muted-foreground uppercase">
        {node.kind} endpoint
      </div>
      <div className="mt-1 truncate text-sm font-semibold">{node.label}</div>
      <Button
        type="button"
        size="sm"
        variant="outline"
        className="mt-3 justify-self-start"
        onClick={() => onAddEvent(node.id)}
      >
        Add event
      </Button>
    </div>
  )
}

function EventNodeCard({
  event,
  position,
  popups,
  onDelete,
  onPointerDown,
  onPointerMove,
  onPointerEnd,
  onUpdate,
}: {
  event: LogicEvent
  position: FlowPosition
  popups: PopupDefinition[]
  onDelete: (eventId: string) => void
  onPointerDown: (
    event: PointerEvent<HTMLDivElement>,
    logicEvent: LogicEvent,
    position: FlowPosition
  ) => void
  onPointerMove: (event: PointerEvent<HTMLDivElement>) => void
  onPointerEnd: (event: PointerEvent<HTMLDivElement>) => void
  onUpdate: (eventId: string, patch: Partial<LogicEvent>) => void
}) {
  return (
    <div
      className="absolute grid gap-3 rounded-3xl border border-border bg-card p-4 shadow-xl"
      style={{
        left: position.x,
        top: position.y,
        width: eventNodeWidth,
        minHeight: eventNodeHeight,
      }}
    >
      <div
        className="cursor-grab rounded-2xl bg-muted/50 px-3 py-2 active:cursor-grabbing"
        onPointerDown={(pointerEvent) =>
          onPointerDown(pointerEvent, event, position)
        }
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
      >
        <div className="text-[10px] tracking-[0.18em] text-muted-foreground uppercase">
          User event
        </div>
        <div className="text-sm font-semibold text-foreground">Click logic</div>
      </div>

      <Field label="Event">
        <NativeSelect
          value={event.eventType}
          onChange={() => onUpdate(event.id, { eventType: "click" })}
        >
          <option value="click">Click</option>
        </NativeSelect>
      </Field>
      <Field label="Action">
        <NativeSelect
          value={event.actionType}
          onChange={() => onUpdate(event.id, { actionType: "showPopup" })}
        >
          <option value="showPopup">Show popup</option>
        </NativeSelect>
      </Field>
      <Field label="Popup canvas">
        <NativeSelect
          value={event.popupId ?? ""}
          onChange={(changeEvent) =>
            onUpdate(event.id, {
              popupId: changeEvent.target.value || undefined,
            })
          }
        >
          <option value="">Select popup</option>
          {popups.map((popup) => (
            <option key={popup.id} value={popup.id}>
              {popup.name}
            </option>
          ))}
        </NativeSelect>
      </Field>
      <Button
        type="button"
        size="sm"
        variant="outline"
        onClick={() => onDelete(event.id)}
      >
        Remove event
      </Button>
    </div>
  )
}

export function WorkflowDesigner({
  canvasNodes,
  events,
  onEventsChange,
  popups,
}: WorkflowDesignerProps) {
  const dragStateRef = useRef<DragState | null>(null)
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
  const canvasSize = useMemo(() => {
    const maxActionY = canvasNodes.reduce((max, node, index) => {
      return Math.max(
        max,
        getActionNodePosition(node, index).y + actionNodeHeight
      )
    }, 0)
    const maxEventX = positionedEvents.reduce(
      (max, item) => Math.max(max, item.position.x + eventNodeWidth),
      eventColumnX + eventNodeWidth
    )
    const maxEventY = positionedEvents.reduce(
      (max, item) => Math.max(max, item.position.y + eventNodeHeight),
      0
    )

    return {
      width: Math.max(1100, maxEventX + canvasPadding),
      height: Math.max(620, maxActionY, maxEventY) + canvasPadding,
    }
  }, [canvasNodes, positionedEvents])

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
          actionType: "showPopup",
          popupId: popups[0]?.id,
          position: getFallbackEventPosition(sourcePosition, sourceEventCount),
        },
      ])
      setContextMenu(null)
    },
    [actionPositions, events, onEventsChange, popups]
  )
  const updateEventPosition = useCallback(
    (eventId: string, position: FlowPosition) => {
      onEventsChange(
        events.map((event) => {
          if (
            event.id !== eventId ||
            positionsEqual(event.position, position)
          ) {
            return event
          }

          return { ...event, position }
        })
      )
    },
    [events, onEventsChange]
  )

  function handleEventPointerDown(
    pointerEvent: PointerEvent<HTMLDivElement>,
    event: LogicEvent,
    position: FlowPosition
  ) {
    pointerEvent.preventDefault()
    pointerEvent.stopPropagation()
    pointerEvent.currentTarget.setPointerCapture(pointerEvent.pointerId)
    dragStateRef.current = {
      pointerId: pointerEvent.pointerId,
      eventId: event.id,
      startClientX: pointerEvent.clientX,
      startClientY: pointerEvent.clientY,
      startPosition: position,
    }
  }

  function handleEventPointerMove(pointerEvent: PointerEvent<HTMLDivElement>) {
    const dragState = dragStateRef.current
    if (!dragState || dragState.pointerId !== pointerEvent.pointerId) {
      return
    }

    pointerEvent.preventDefault()
    updateEventPosition(dragState.eventId, {
      x:
        dragState.startPosition.x +
        pointerEvent.clientX -
        dragState.startClientX,
      y:
        dragState.startPosition.y +
        pointerEvent.clientY -
        dragState.startClientY,
    })
  }

  function handleEventPointerEnd(pointerEvent: PointerEvent<HTMLDivElement>) {
    const dragState = dragStateRef.current
    if (!dragState || dragState.pointerId !== pointerEvent.pointerId) {
      return
    }

    if (pointerEvent.currentTarget.hasPointerCapture(pointerEvent.pointerId)) {
      pointerEvent.currentTarget.releasePointerCapture(pointerEvent.pointerId)
    }
    dragStateRef.current = null
  }

  return (
    <div className="relative h-full min-h-[620px] overflow-auto rounded-[28px] border border-border/70 bg-muted/30">
      <div
        className="relative bg-[radial-gradient(circle_at_1px_1px,hsl(var(--border))_1px,transparent_0)] [background-size:24px_24px]"
        style={{ width: canvasSize.width, height: canvasSize.height }}
        onPointerDown={() => setContextMenu(null)}
      >
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          width={canvasSize.width}
          height={canvasSize.height}
        >
          <defs>
            <marker
              id="workflow-arrow"
              markerHeight="8"
              markerWidth="8"
              orient="auto"
              refX="7"
              refY="4"
            >
              <path d="M0,0 L8,4 L0,8 Z" className="fill-foreground/50" />
            </marker>
          </defs>
          {positionedEvents.map(({ event, sourcePosition, position }) => {
            const startX = sourcePosition.x + actionNodeWidth
            const startY = sourcePosition.y + actionNodeHeight / 2
            const endX = position.x
            const endY = position.y + 38
            const midX = startX + Math.max(80, (endX - startX) / 2)

            return (
              <path
                key={`edge-${event.id}`}
                d={`M ${startX} ${startY} C ${midX} ${startY}, ${midX} ${endY}, ${endX} ${endY}`}
                className="fill-none stroke-foreground/35"
                strokeWidth="2"
                markerEnd="url(#workflow-arrow)"
              />
            )
          })}
        </svg>

        {canvasNodes.map((node, index) => (
          <ActionNodeCard
            key={node.id}
            node={node}
            position={getActionNodePosition(node, index)}
            onAddEvent={addEvent}
            onOpenMenu={setContextMenu}
          />
        ))}

        {positionedEvents.map(({ event, position }) => (
          <EventNodeCard
            key={event.id}
            event={event}
            position={position}
            popups={popups}
            onDelete={deleteEvent}
            onPointerDown={handleEventPointerDown}
            onPointerMove={handleEventPointerMove}
            onPointerEnd={handleEventPointerEnd}
            onUpdate={updateEvent}
          />
        ))}
      </div>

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
            Add click event
          </Button>
        </div>
      ) : null}
    </div>
  )
}
