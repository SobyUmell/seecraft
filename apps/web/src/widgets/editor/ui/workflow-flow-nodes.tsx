"use client"

import { Handle, Position, type NodeProps } from "@xyflow/react"
import { Button } from "@workspace/ui/components/button"
import type {
  LogicEvent,
  PopupDefinition,
} from "@/src/entities/project/model/editor-content"
import { Field, NativeSelect } from "./editor-form-controls"

function LogicActionNode({ data }: NodeProps) {
  const label = String(data.label ?? "Action")
  const kind = String(data.kind ?? "element")

  return (
    <div className="min-w-44 rounded-2xl border-2 border-dashed border-foreground/35 bg-background/80 px-4 py-3 text-foreground shadow-sm backdrop-blur">
      <div className="text-[10px] tracking-[0.18em] text-muted-foreground uppercase">
        {kind} endpoint
      </div>
      <div className="mt-1 text-sm font-semibold">{label}</div>
      <div className="mt-2 text-[11px] text-muted-foreground">
        Right-click to add an event
      </div>
      <Handle type="source" position={Position.Right} />
    </div>
  )
}

function EventNode({ data }: NodeProps) {
  const event = data.event as LogicEvent
  const popups = data.popups as PopupDefinition[]
  const onUpdate = data.onUpdate as (
    eventId: string,
    patch: Partial<LogicEvent>
  ) => void
  const onDelete = data.onDelete as (eventId: string) => void

  return (
    <div className="grid min-w-64 gap-3 rounded-3xl border border-border bg-card p-4 shadow-xl">
      <Handle type="target" position={Position.Left} />
      <div>
        <div className="text-[10px] tracking-[0.18em] text-muted-foreground uppercase">
          User event
        </div>
        <div className="text-sm font-semibold text-foreground">Click logic</div>
      </div>
      <Field label="Event">
        <NativeSelect
          className="nodrag nowheel"
          value={event.eventType}
          onChange={() => onUpdate(event.id, { eventType: "click" })}
        >
          <option value="click">Click</option>
        </NativeSelect>
      </Field>
      <Field label="Action">
        <NativeSelect
          className="nodrag nowheel"
          value={event.actionType}
          onChange={() => onUpdate(event.id, { actionType: "showPopup" })}
        >
          <option value="showPopup">Show popup</option>
        </NativeSelect>
      </Field>
      <Field label="Popup canvas">
        <NativeSelect
          className="nodrag nowheel"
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
        className="nodrag"
        onClick={() => onDelete(event.id)}
      >
        Remove event
      </Button>
      <Handle type="source" position={Position.Right} />
    </div>
  )
}

export const workflowNodeTypes = {
  action: LogicActionNode,
  event: EventNode,
}
