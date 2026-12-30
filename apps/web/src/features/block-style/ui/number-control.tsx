"use client"

import { useEffect, useState } from "react"
import { getNumericValue } from "@/entities/block"
import { Field } from "@/shared/ui"
import { Input } from "@workspace/ui/components/input"
import type { ControlProps } from "./control-types"

export function NumberControl({
  label,
  propKey,
  selectedProps,
  viewport,
  min = 0,
  max,
  step = 1,
  defaultValue = min,
  onUpdateSelectedProp,
}: ControlProps & {
  label: string
  propKey: string
  min?: number
  max?: number
  step?: number
  defaultValue?: number
}) {
  const currentValue = getNumericValue(selectedProps, propKey, viewport)
  const [inputValue, setInputValue] = useState(
    String(currentValue ?? defaultValue)
  )

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      setInputValue(String(currentValue ?? defaultValue))
    })

    return () => cancelAnimationFrame(frame)
  }, [currentValue, defaultValue])

  function updateValue(value: number) {
    if (!Number.isFinite(value)) {
      return
    }

    const nextValue = Math.min(
      Math.max(value, min),
      max ?? Number.POSITIVE_INFINITY
    )
    setInputValue(String(nextValue))
    onUpdateSelectedProp(propKey, nextValue)
  }

  function restoreDefault() {
    if (inputValue.trim()) {
      return
    }

    updateValue(defaultValue)
  }

  return (
    <Field label={label}>
      <div className="grid h-10 grid-cols-[36px_minmax(0,1fr)_36px] overflow-hidden rounded-xl border border-input bg-background focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50">
        <button
          type="button"
          className="border-r border-input text-sm font-semibold text-muted-foreground hover:bg-muted hover:text-foreground"
          onClick={() => updateValue((currentValue ?? defaultValue) - step)}
        >
          -
        </button>
        <Input
          type="number"
          value={inputValue}
          min={min}
          max={max}
          step={step}
          inputMode="decimal"
          onChange={(event) => {
            const nextValue = event.target.value
            setInputValue(nextValue)

            if (nextValue.trim()) {
              const parsedValue = Number(nextValue)

              if (Number.isFinite(parsedValue)) {
                updateValue(parsedValue)
              }
            }
          }}
          onBlur={restoreDefault}
          className="h-full rounded-none border-0 bg-transparent text-center shadow-none focus-visible:ring-0"
        />
        <button
          type="button"
          className="border-l border-input text-sm font-semibold text-muted-foreground hover:bg-muted hover:text-foreground"
          onClick={() => updateValue((currentValue ?? defaultValue) + step)}
        >
          +
        </button>
      </div>
    </Field>
  )
}
