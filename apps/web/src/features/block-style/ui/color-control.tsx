"use client"

import { getStringValue } from "@/entities/block"
import { Field } from "@/shared/ui"
import { Input } from "@workspace/ui/components/input"
import type { ControlProps } from "./control-types"

import { normalizeColorValue } from "../lib/color"

export function ColorControl({
  label,
  propKey,
  selectedProps,
  viewport,
  fallback = "#000000",
  onUpdateSelectedProp,
}: ControlProps & {
  label: string
  propKey: string
  fallback?: string
}) {
  const color =
    normalizeColorValue(getStringValue(selectedProps, propKey, viewport)) ??
    fallback

  return (
    <Field label={label}>
      <div className="flex h-10 items-center gap-2 rounded-xl border border-input bg-background px-2 focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50">
        <Input
          type="color"
          value={color}
          onChange={(event) =>
            onUpdateSelectedProp(propKey, event.target.value)
          }
          className="h-7 w-9 shrink-0 cursor-pointer rounded-lg border-0 bg-transparent p-0 shadow-none focus-visible:ring-0"
        />
        <span className="font-mono text-xs text-foreground">{color}</span>
      </div>
    </Field>
  )
}
