"use client"

import type { Node } from "@craftjs/core"
import { useEffect, useState } from "react"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Field, NativeSelect } from "./editor-form-controls"
import {
  fontFamilyOptions,
  getBooleanValue,
  getNumericValue,
  getStringValue,
  type EditorViewport,
} from "./editor-responsive"

type UpdateSelectedProp = (
  key: string,
  value: boolean | number | string
) => void

type ToolboxStyleInspectorProps = {
  selectedNodeId?: string
  selectedNode: Node | null
  selectedProps?: Record<string, unknown>
  selectedType?: string
  viewport: EditorViewport
  onUpdateSelectedProp: UpdateSelectedProp
  onClearViewportOverrides: () => void
}

type ControlProps = {
  selectedProps?: Record<string, unknown>
  viewport: EditorViewport
  onUpdateSelectedProp: UpdateSelectedProp
}

const defaultFontFamily = "Inter, sans-serif"

function normalizeColorValue(value: string, fallback = "#000000") {
  const trimmedValue = value.trim()

  if (/^#[0-9a-fA-F]{6}$/.test(trimmedValue)) {
    return trimmedValue
  }

  if (/^#[0-9a-fA-F]{3}$/.test(trimmedValue)) {
    return `#${trimmedValue
      .slice(1)
      .split("")
      .map((character) => character + character)
      .join("")}`
  }

  return fallback
}

function ColorControl({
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
  const color = normalizeColorValue(
    getStringValue(selectedProps, propKey, viewport),
    fallback
  )

  return (
    <Field label={label}>
      <div className="flex h-10 items-center gap-2 rounded-xl border border-input bg-background px-2 focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50">
        <Input
          type="color"
          value={color}
          onChange={(event) => onUpdateSelectedProp(propKey, event.target.value)}
          className="h-7 w-9 shrink-0 cursor-pointer rounded-lg border-0 bg-transparent p-0 shadow-none focus-visible:ring-0"
        />
        <span className="font-mono text-xs text-foreground">{color}</span>
      </div>
    </Field>
  )
}

function NumberControl({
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

function TextControl({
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

function AlignmentControl({
  selectedProps,
  viewport,
  label = "Alignment",
  propKey = "alignSelf",
  onUpdateSelectedProp,
}: ControlProps & { label?: string; propKey?: string }) {
  return (
    <Field label={label}>
      <NativeSelect
        value={getStringValue(selectedProps, propKey, viewport) || "auto"}
        onChange={(event) =>
          onUpdateSelectedProp(propKey, event.target.value)
        }
      >
        {propKey === "alignSelf" ? <option value="auto">Auto</option> : null}
        <option value="flex-start">Start</option>
        <option value="center">Center</option>
        <option value="flex-end">End</option>
        <option value="stretch">Stretch</option>
      </NativeSelect>
    </Field>
  )
}

function DirectionControl({
  selectedProps,
  viewport,
  onUpdateSelectedProp,
}: ControlProps) {
  return (
    <Field label="Direction">
      <NativeSelect
        value={getStringValue(selectedProps, "direction", viewport) || "column"}
        onChange={(event) =>
          onUpdateSelectedProp("direction", event.target.value)
        }
      >
        <option value="column">Column</option>
        <option value="row">Row</option>
      </NativeSelect>
    </Field>
  )
}

function TextBlockControls({
  selectedProps,
  viewport,
  onUpdateSelectedProp,
}: ControlProps) {
  return (
    <div className="grid gap-3">
      <TextControl
        label="Text"
        propKey="text"
        selectedProps={selectedProps}
        viewport={viewport}
        defaultValue="Text"
        onUpdateSelectedProp={onUpdateSelectedProp}
      />
      <NumberControl
        label="Font size"
        propKey="fontSize"
        selectedProps={selectedProps}
        viewport={viewport}
        min={8}
        max={160}
        onUpdateSelectedProp={onUpdateSelectedProp}
      />
      <ColorControl
        label="Text color"
        propKey="color"
        selectedProps={selectedProps}
        viewport={viewport}
        fallback="#111827"
        onUpdateSelectedProp={onUpdateSelectedProp}
      />
      <Field label="Font family">
        <NativeSelect
          value={
            getStringValue(selectedProps, "fontFamily", viewport) ||
            defaultFontFamily
          }
          onChange={(event) =>
            onUpdateSelectedProp("fontFamily", event.target.value)
          }
        >
          {fontFamilyOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </NativeSelect>
      </Field>
      <Field label="Font weight">
        <NativeSelect
          value={getStringValue(selectedProps, "fontWeight", viewport) || "400"}
          onChange={(event) =>
            onUpdateSelectedProp("fontWeight", event.target.value)
          }
        >
          <option value="400">Regular</option>
          <option value="500">Medium</option>
          <option value="600">Semibold</option>
          <option value="700">Bold</option>
        </NativeSelect>
      </Field>
      <Field label="Text alignment">
        <NativeSelect
          value={getStringValue(selectedProps, "textAlign", viewport) || "left"}
          onChange={(event) =>
            onUpdateSelectedProp("textAlign", event.target.value)
          }
        >
          <option value="left">Left</option>
          <option value="center">Center</option>
          <option value="right">Right</option>
        </NativeSelect>
      </Field>
      <AlignmentControl
        selectedProps={selectedProps}
        viewport={viewport}
        onUpdateSelectedProp={onUpdateSelectedProp}
      />
      <TextControl
        label="Line height"
        propKey="lineHeight"
        selectedProps={selectedProps}
        viewport={viewport}
        defaultValue="normal"
        onUpdateSelectedProp={onUpdateSelectedProp}
      />
      <TextControl
        label="Letter spacing"
        propKey="letterSpacing"
        selectedProps={selectedProps}
        viewport={viewport}
        defaultValue="normal"
        onUpdateSelectedProp={onUpdateSelectedProp}
      />
      <SizeControls
        selectedProps={selectedProps}
        viewport={viewport}
        onUpdateSelectedProp={onUpdateSelectedProp}
      />
    </div>
  )
}

function SizeControls({
  selectedProps,
  viewport,
  onUpdateSelectedProp,
}: ControlProps) {
  return (
    <>
      <label className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
        <input
          type="checkbox"
          checked={getBooleanValue(selectedProps, "fullWidth", viewport)}
          onChange={(event) =>
            onUpdateSelectedProp("fullWidth", event.target.checked)
          }
        />
        Full width
      </label>
      <NumberControl
        label="Width"
        propKey="width"
        selectedProps={selectedProps}
        viewport={viewport}
        max={2400}
        step={10}
        onUpdateSelectedProp={onUpdateSelectedProp}
      />
      <NumberControl
        label="Min width"
        propKey="minWidth"
        selectedProps={selectedProps}
        viewport={viewport}
        max={2400}
        step={10}
        onUpdateSelectedProp={onUpdateSelectedProp}
      />
      <NumberControl
        label="Max width"
        propKey="maxWidth"
        selectedProps={selectedProps}
        viewport={viewport}
        max={2400}
        step={10}
        onUpdateSelectedProp={onUpdateSelectedProp}
      />
    </>
  )
}

function ButtonBlockControls({
  selectedProps,
  viewport,
  onUpdateSelectedProp,
}: ControlProps) {
  return (
    <div className="grid gap-3">
      <TextControl
        label="Label"
        propKey="text"
        selectedProps={selectedProps}
        viewport={viewport}
        defaultValue="Button"
        onUpdateSelectedProp={onUpdateSelectedProp}
      />
      <Field label="Variant">
        <NativeSelect
          value={
            getStringValue(selectedProps, "variant", viewport) || "default"
          }
          onChange={(event) =>
            onUpdateSelectedProp("variant", event.target.value)
          }
        >
          <option value="default">Default</option>
          <option value="outline">Outline</option>
          <option value="secondary">Secondary</option>
        </NativeSelect>
      </Field>
      <ColorControl
        label="Background color"
        propKey="backgroundColor"
        selectedProps={selectedProps}
        viewport={viewport}
        fallback="#111827"
        onUpdateSelectedProp={onUpdateSelectedProp}
      />
      <ColorControl
        label="Text color"
        propKey="textColor"
        selectedProps={selectedProps}
        viewport={viewport}
        fallback="#ffffff"
        onUpdateSelectedProp={onUpdateSelectedProp}
      />
      <NumberControl
        label="Font size"
        propKey="fontSize"
        selectedProps={selectedProps}
        viewport={viewport}
        min={8}
        max={80}
        onUpdateSelectedProp={onUpdateSelectedProp}
      />
      <Field label="Font family">
        <NativeSelect
          value={
            getStringValue(selectedProps, "fontFamily", viewport) ||
            defaultFontFamily
          }
          onChange={(event) =>
            onUpdateSelectedProp("fontFamily", event.target.value)
          }
        >
          {fontFamilyOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </NativeSelect>
      </Field>
      <Field label="Font weight">
        <NativeSelect
          value={getStringValue(selectedProps, "fontWeight", viewport) || "500"}
          onChange={(event) =>
            onUpdateSelectedProp("fontWeight", event.target.value)
          }
        >
          <option value="400">Regular</option>
          <option value="500">Medium</option>
          <option value="600">Semibold</option>
          <option value="700">Bold</option>
        </NativeSelect>
      </Field>
      <NumberControl
        label="Corner radius"
        propKey="borderRadius"
        selectedProps={selectedProps}
        viewport={viewport}
        max={96}
        onUpdateSelectedProp={onUpdateSelectedProp}
      />
      <NumberControl
        label="Horizontal padding"
        propKey="paddingX"
        selectedProps={selectedProps}
        viewport={viewport}
        max={96}
        onUpdateSelectedProp={onUpdateSelectedProp}
      />
      <NumberControl
        label="Vertical padding"
        propKey="paddingY"
        selectedProps={selectedProps}
        viewport={viewport}
        max={96}
        onUpdateSelectedProp={onUpdateSelectedProp}
      />
      <AlignmentControl
        selectedProps={selectedProps}
        viewport={viewport}
        onUpdateSelectedProp={onUpdateSelectedProp}
      />
      <SizeControls
        selectedProps={selectedProps}
        viewport={viewport}
        onUpdateSelectedProp={onUpdateSelectedProp}
      />
    </div>
  )
}

function InputBlockControls({
  selectedProps,
  viewport,
  onUpdateSelectedProp,
}: ControlProps) {
  return (
    <div className="grid gap-3">
      <TextControl
        label="Placeholder"
        propKey="placeholder"
        selectedProps={selectedProps}
        viewport={viewport}
        defaultValue="Input"
        onUpdateSelectedProp={onUpdateSelectedProp}
      />
      <TextControl
        label="Feedback key"
        propKey="name"
        selectedProps={selectedProps}
        viewport={viewport}
        defaultValue="email"
        placeholder="email"
        onUpdateSelectedProp={onUpdateSelectedProp}
      />
      <ColorControl
        label="Text color"
        propKey="textColor"
        selectedProps={selectedProps}
        viewport={viewport}
        fallback="#111827"
        onUpdateSelectedProp={onUpdateSelectedProp}
      />
      <ColorControl
        label="Background color"
        propKey="backgroundColor"
        selectedProps={selectedProps}
        viewport={viewport}
        fallback="#ffffff"
        onUpdateSelectedProp={onUpdateSelectedProp}
      />
      <ColorControl
        label="Border color"
        propKey="borderColor"
        selectedProps={selectedProps}
        viewport={viewport}
        fallback="#d4d4d8"
        onUpdateSelectedProp={onUpdateSelectedProp}
      />
      <NumberControl
        label="Font size"
        propKey="fontSize"
        selectedProps={selectedProps}
        viewport={viewport}
        min={8}
        max={80}
        onUpdateSelectedProp={onUpdateSelectedProp}
      />
      <Field label="Font family">
        <NativeSelect
          value={
            getStringValue(selectedProps, "fontFamily", viewport) ||
            defaultFontFamily
          }
          onChange={(event) =>
            onUpdateSelectedProp("fontFamily", event.target.value)
          }
        >
          {fontFamilyOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </NativeSelect>
      </Field>
      <Field label="Font weight">
        <NativeSelect
          value={getStringValue(selectedProps, "fontWeight", viewport) || "400"}
          onChange={(event) =>
            onUpdateSelectedProp("fontWeight", event.target.value)
          }
        >
          <option value="400">Regular</option>
          <option value="500">Medium</option>
          <option value="600">Semibold</option>
          <option value="700">Bold</option>
        </NativeSelect>
      </Field>
      <TextControl
        label="Line height"
        propKey="lineHeight"
        selectedProps={selectedProps}
        viewport={viewport}
        defaultValue="normal"
        onUpdateSelectedProp={onUpdateSelectedProp}
      />
      <TextControl
        label="Letter spacing"
        propKey="letterSpacing"
        selectedProps={selectedProps}
        viewport={viewport}
        defaultValue="normal"
        onUpdateSelectedProp={onUpdateSelectedProp}
      />
      <NumberControl
        label="Corner radius"
        propKey="borderRadius"
        selectedProps={selectedProps}
        viewport={viewport}
        max={96}
        onUpdateSelectedProp={onUpdateSelectedProp}
      />
      <AlignmentControl
        selectedProps={selectedProps}
        viewport={viewport}
        onUpdateSelectedProp={onUpdateSelectedProp}
      />
      <SizeControls
        selectedProps={selectedProps}
        viewport={viewport}
        onUpdateSelectedProp={onUpdateSelectedProp}
      />
    </div>
  )
}

function MediaBlockControls({
  selectedProps,
  viewport,
  onUpdateSelectedProp,
  isVideo = false,
}: ControlProps & { isVideo?: boolean }) {
  return (
    <div className="grid gap-3">
      <TextControl
        label="Source URL"
        propKey="src"
        selectedProps={selectedProps}
        viewport={viewport}
        defaultValue=""
        placeholder="https://..."
        onUpdateSelectedProp={onUpdateSelectedProp}
      />
      {!isVideo ? (
        <TextControl
          label="Alt text"
          propKey="alt"
          selectedProps={selectedProps}
          viewport={viewport}
          defaultValue=""
          placeholder="Describe the image"
          onUpdateSelectedProp={onUpdateSelectedProp}
        />
      ) : null}
      <Field label="Object fit">
        <NativeSelect
          value={getStringValue(selectedProps, "objectFit", viewport) || "cover"}
          onChange={(event) =>
            onUpdateSelectedProp("objectFit", event.target.value)
          }
        >
          <option value="cover">Cover</option>
          <option value="contain">Contain</option>
          <option value="fill">Fill</option>
        </NativeSelect>
      </Field>
      <NumberControl
        label="Corner radius"
        propKey="borderRadius"
        selectedProps={selectedProps}
        viewport={viewport}
        max={128}
        onUpdateSelectedProp={onUpdateSelectedProp}
      />
      <AlignmentControl
        selectedProps={selectedProps}
        viewport={viewport}
        onUpdateSelectedProp={onUpdateSelectedProp}
      />
      <SizeControls
        selectedProps={selectedProps}
        viewport={viewport}
        onUpdateSelectedProp={onUpdateSelectedProp}
      />
    </div>
  )
}

function CanvasControls({
  selectedProps,
  viewport,
  onUpdateSelectedProp,
  isPageCanvas = false,
}: ControlProps & { isPageCanvas?: boolean }) {
  return (
    <div className="grid gap-3">
      <ColorControl
        label="Background color"
        propKey="backgroundColor"
        selectedProps={selectedProps}
        viewport={viewport}
        fallback="#ffffff"
        onUpdateSelectedProp={onUpdateSelectedProp}
      />
      <ColorControl
        label="Border color"
        propKey="borderColor"
        selectedProps={selectedProps}
        viewport={viewport}
        fallback="#d4d4d8"
        onUpdateSelectedProp={onUpdateSelectedProp}
      />
      <ColorControl
        label="Text color"
        propKey="textColor"
        selectedProps={selectedProps}
        viewport={viewport}
        fallback="#111827"
        onUpdateSelectedProp={onUpdateSelectedProp}
      />
      <NumberControl
        label="Padding"
        propKey="padding"
        selectedProps={selectedProps}
        viewport={viewport}
        max={160}
        onUpdateSelectedProp={onUpdateSelectedProp}
      />
      <NumberControl
        label="Horizontal padding"
        propKey="paddingX"
        selectedProps={selectedProps}
        viewport={viewport}
        max={160}
        onUpdateSelectedProp={onUpdateSelectedProp}
      />
      <NumberControl
        label="Vertical padding"
        propKey="paddingY"
        selectedProps={selectedProps}
        viewport={viewport}
        max={160}
        onUpdateSelectedProp={onUpdateSelectedProp}
      />
      {!isPageCanvas ? (
        <NumberControl
          label="Corner radius"
          propKey="borderRadius"
          selectedProps={selectedProps}
          viewport={viewport}
          max={128}
          onUpdateSelectedProp={onUpdateSelectedProp}
        />
      ) : null}
      {!isPageCanvas ? (
        <AlignmentControl
          selectedProps={selectedProps}
          viewport={viewport}
          onUpdateSelectedProp={onUpdateSelectedProp}
        />
      ) : null}
      <AlignmentControl
        label="Content alignment"
        propKey="alignItems"
        selectedProps={selectedProps}
        viewport={viewport}
        onUpdateSelectedProp={onUpdateSelectedProp}
      />
      <DirectionControl
        selectedProps={selectedProps}
        viewport={viewport}
        onUpdateSelectedProp={onUpdateSelectedProp}
      />
      <NumberControl
        label="Gap"
        propKey="gap"
        selectedProps={selectedProps}
        viewport={viewport}
        max={160}
        onUpdateSelectedProp={onUpdateSelectedProp}
      />
      {!isPageCanvas ? (
        <>
          <NumberControl
            label="Max width"
            propKey="maxWidth"
            selectedProps={selectedProps}
            viewport={viewport}
            max={2400}
            step={10}
            onUpdateSelectedProp={onUpdateSelectedProp}
          />
          <label className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
            <input
              type="checkbox"
              checked={getBooleanValue(selectedProps, "fullWidth", viewport)}
              onChange={(event) =>
                onUpdateSelectedProp("fullWidth", event.target.checked)
              }
            />
            Full width
          </label>
          <NumberControl
            label="Width"
            propKey="width"
            selectedProps={selectedProps}
            viewport={viewport}
            max={2400}
            step={10}
            onUpdateSelectedProp={onUpdateSelectedProp}
          />
          <NumberControl
            label="Min width"
            propKey="minWidth"
            selectedProps={selectedProps}
            viewport={viewport}
            max={2400}
            step={10}
            onUpdateSelectedProp={onUpdateSelectedProp}
          />
          <NumberControl
            label="Min height"
            propKey="minHeight"
            selectedProps={selectedProps}
            viewport={viewport}
            max={1600}
            step={10}
            onUpdateSelectedProp={onUpdateSelectedProp}
          />
        </>
      ) : null}
    </div>
  )
}

export function ToolboxStyleInspector({
  selectedNodeId,
  selectedNode,
  selectedProps,
  selectedType,
  viewport,
  onUpdateSelectedProp,
  onClearViewportOverrides,
}: ToolboxStyleInspectorProps) {
  return (
    <div className="grid gap-4">
      {selectedNode && viewport !== "desktop" ? (
        <Button size="sm" variant="outline" onClick={onClearViewportOverrides}>
          Clear {viewport} overrides
        </Button>
      ) : null}

      {!selectedNode ? (
        <p className="text-xs leading-5 text-muted-foreground">
          Select something on the canvas to tune content, colors, spacing, and
          responsive overrides.
        </p>
      ) : null}

      {selectedType === "TextBlock" ? (
        <TextBlockControls
          selectedProps={selectedProps}
          viewport={viewport}
          onUpdateSelectedProp={onUpdateSelectedProp}
        />
      ) : null}

      {selectedType === "ButtonBlock" ? (
        <ButtonBlockControls
          selectedProps={selectedProps}
          viewport={viewport}
          onUpdateSelectedProp={onUpdateSelectedProp}
        />
      ) : null}

      {selectedType === "InputBlock" ? (
        <InputBlockControls
          selectedProps={selectedProps}
          viewport={viewport}
          onUpdateSelectedProp={onUpdateSelectedProp}
        />
      ) : null}

      {selectedType === "ImageBlock" || selectedType === "VideoBlock" ? (
        <MediaBlockControls
          selectedProps={selectedProps}
          viewport={viewport}
          isVideo={selectedType === "VideoBlock"}
          onUpdateSelectedProp={onUpdateSelectedProp}
        />
      ) : null}

      {selectedType === "Canvas" || selectedType === "FormBlock" || selectedType === "div" ? (
        <CanvasControls
          selectedProps={selectedProps}
          viewport={viewport}
          isPageCanvas={selectedNodeId === "ROOT"}
          onUpdateSelectedProp={onUpdateSelectedProp}
        />
      ) : null}
    </div>
  )
}
