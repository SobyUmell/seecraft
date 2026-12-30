"use client"

import { useEffect, useState } from "react"
import { getStringValue } from "@/entities/block"
import { Field } from "@/shared/ui"
import { Input } from "@workspace/ui/components/input"
import type { ControlProps } from "./control-types"

export function TextControl({
  label,
  propKey,
  selectedProps,
  viewport,
  defaultValue,
  placeholder,
  onUpdateSelectedProp,
}: ControlProps & {
  label: string
  propKey: string
  defaultValue: string
  placeholder?: string
}) {
  const currentValue = getStringValue(selectedProps, propKey, viewport)
  const [inputValue, setInputValue] = useState(currentValue || defaultValue)

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      setInputValue(currentValue || defaultValue)
    })

    return () => cancelAnimationFrame(frame)
  }, [currentValue, defaultValue])

  function restoreDefault() {
    if (inputValue.trim()) {
      return
    }

    setInputValue(defaultValue)
    onUpdateSelectedProp(propKey, defaultValue)
  }

  return (
    <Field label={label}>
      <Input
        value={inputValue}
        placeholder={placeholder}
        onChange={(event) => {
          const nextValue = event.target.value
          setInputValue(nextValue)
          onUpdateSelectedProp(propKey, nextValue)
        }}
        onBlur={restoreDefault}
      />
    </Field>
  )
}
