"use client"

import type { Node } from "@craftjs/core"
import { useEffect, useState } from "react"
import {
  defaultFontFamily,
  fontFamilyOptions,
  getBooleanValue,
  getNumericValue,
  getStringValue,
  getViewportLabel,
  type EditorViewport,
} from "@/entities/block"
import { useTranslations } from "@/shared/i18n"
import { Field, NativeSelect } from "@/shared/ui"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"

type UpdateSelectedProp = (
  key: string,
  value: boolean | number | string
) => void

type BlockStyleInspectorProps = {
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
  label,
  propKey = "alignSelf",
  onUpdateSelectedProp,
}: ControlProps & { label?: string; propKey?: string }) {
  const t = useTranslations()

  return (
    <Field label={label ?? t.styleAlignment}>
      <NativeSelect
        value={getStringValue(selectedProps, propKey, viewport) || "auto"}
        onChange={(event) => onUpdateSelectedProp(propKey, event.target.value)}
      >
        {propKey === "alignSelf" ? (
          <option value="auto">{t.styleAuto}</option>
        ) : null}
        <option value="flex-start">{t.styleStart}</option>
        <option value="center">{t.styleCenter}</option>
        <option value="flex-end">{t.styleEnd}</option>
        <option value="stretch">{t.styleStretch}</option>
      </NativeSelect>
    </Field>
  )
}

function DirectionControl({
  selectedProps,
  viewport,
  onUpdateSelectedProp,
}: ControlProps) {
  const t = useTranslations()

  return (
    <Field label={t.styleDirection}>
      <NativeSelect
        value={getStringValue(selectedProps, "direction", viewport) || "column"}
        onChange={(event) =>
          onUpdateSelectedProp("direction", event.target.value)
        }
      >
        <option value="column">{t.styleColumn}</option>
        <option value="row">{t.styleRow}</option>
      </NativeSelect>
    </Field>
  )
}

function TextBlockControls({
  selectedProps,
  viewport,
  onUpdateSelectedProp,
}: ControlProps) {
  const t = useTranslations()

  return (
    <div className="grid gap-3">
      <TextControl
        label={t.styleText}
        propKey="text"
        selectedProps={selectedProps}
        viewport={viewport}
        defaultValue={t.styleText}
        onUpdateSelectedProp={onUpdateSelectedProp}
      />
      <NumberControl
        label={t.styleFontSize}
        propKey="fontSize"
        selectedProps={selectedProps}
        viewport={viewport}
        min={8}
        max={160}
        onUpdateSelectedProp={onUpdateSelectedProp}
      />
      <ColorControl
        label={t.styleTextColor}
        propKey="color"
        selectedProps={selectedProps}
        viewport={viewport}
        fallback="#111827"
        onUpdateSelectedProp={onUpdateSelectedProp}
      />
      <Field label={t.styleFontFamily}>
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
      <Field label={t.styleFontWeight}>
        <NativeSelect
          value={getStringValue(selectedProps, "fontWeight", viewport) || "400"}
          onChange={(event) =>
            onUpdateSelectedProp("fontWeight", event.target.value)
          }
        >
          <option value="400">{t.styleWeightRegular}</option>
          <option value="500">{t.styleWeightMedium}</option>
          <option value="600">{t.styleWeightSemibold}</option>
          <option value="700">{t.styleWeightBold}</option>
        </NativeSelect>
      </Field>
      <Field label={t.styleTextAlignment}>
        <NativeSelect
          value={getStringValue(selectedProps, "textAlign", viewport) || "left"}
          onChange={(event) =>
            onUpdateSelectedProp("textAlign", event.target.value)
          }
        >
          <option value="left">{t.styleLeft}</option>
          <option value="center">{t.styleCenter}</option>
          <option value="right">{t.styleRight}</option>
        </NativeSelect>
      </Field>
      <AlignmentControl
        selectedProps={selectedProps}
        viewport={viewport}
        onUpdateSelectedProp={onUpdateSelectedProp}
      />
      <TextControl
        label={t.styleLineHeight}
        propKey="lineHeight"
        selectedProps={selectedProps}
        viewport={viewport}
        defaultValue="normal"
        onUpdateSelectedProp={onUpdateSelectedProp}
      />
      <TextControl
        label={t.styleLetterSpacing}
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
  const t = useTranslations()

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
        {t.styleFullWidth}
      </label>
      <NumberControl
        label={t.styleWidth}
        propKey="width"
        selectedProps={selectedProps}
        viewport={viewport}
        max={2400}
        step={10}
        onUpdateSelectedProp={onUpdateSelectedProp}
      />
      <NumberControl
        label={t.styleHeight}
        propKey="height"
        selectedProps={selectedProps}
        viewport={viewport}
        max={2400}
        step={10}
        onUpdateSelectedProp={onUpdateSelectedProp}
      />
      <NumberControl
        label={t.styleMinWidth}
        propKey="minWidth"
        selectedProps={selectedProps}
        viewport={viewport}
        max={2400}
        step={10}
        onUpdateSelectedProp={onUpdateSelectedProp}
      />
      <NumberControl
        label={t.styleMaxWidth}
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
  const t = useTranslations()

  return (
    <div className="grid gap-3">
      <TextControl
        label={t.styleLabel}
        propKey="text"
        selectedProps={selectedProps}
        viewport={viewport}
        defaultValue={t.insertButtonText}
        onUpdateSelectedProp={onUpdateSelectedProp}
      />
      <Field label={t.styleVariant}>
        <NativeSelect
          value={
            getStringValue(selectedProps, "variant", viewport) || "default"
          }
          onChange={(event) =>
            onUpdateSelectedProp("variant", event.target.value)
          }
        >
          <option value="default">{t.styleVariantDefault}</option>
          <option value="outline">{t.styleVariantOutline}</option>
          <option value="secondary">{t.styleVariantSecondary}</option>
          <option value="raised">{t.styleVariantRaised}</option>
        </NativeSelect>
      </Field>
      <ColorControl
        label={t.styleBackgroundColor}
        propKey="backgroundColor"
        selectedProps={selectedProps}
        viewport={viewport}
        fallback="#111827"
        onUpdateSelectedProp={onUpdateSelectedProp}
      />
      <ColorControl
        label={t.styleTextColor}
        propKey="textColor"
        selectedProps={selectedProps}
        viewport={viewport}
        fallback="#ffffff"
        onUpdateSelectedProp={onUpdateSelectedProp}
      />
      <NumberControl
        label={t.styleFontSize}
        propKey="fontSize"
        selectedProps={selectedProps}
        viewport={viewport}
        min={8}
        max={80}
        onUpdateSelectedProp={onUpdateSelectedProp}
      />
      <Field label={t.styleFontFamily}>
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
      <Field label={t.styleFontWeight}>
        <NativeSelect
          value={getStringValue(selectedProps, "fontWeight", viewport) || "500"}
          onChange={(event) =>
            onUpdateSelectedProp("fontWeight", event.target.value)
          }
        >
          <option value="400">{t.styleWeightRegular}</option>
          <option value="500">{t.styleWeightMedium}</option>
          <option value="600">{t.styleWeightSemibold}</option>
          <option value="700">{t.styleWeightBold}</option>
        </NativeSelect>
      </Field>
      <NumberControl
        label={t.styleCornerRadius}
        propKey="borderRadius"
        selectedProps={selectedProps}
        viewport={viewport}
        max={96}
        onUpdateSelectedProp={onUpdateSelectedProp}
      />
      <NumberControl
        label={t.styleHorizontalPadding}
        propKey="paddingX"
        selectedProps={selectedProps}
        viewport={viewport}
        max={96}
        onUpdateSelectedProp={onUpdateSelectedProp}
      />
      <NumberControl
        label={t.styleVerticalPadding}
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
  const t = useTranslations()

  return (
    <div className="grid gap-3">
      <TextControl
        label={t.stylePlaceholder}
        propKey="placeholder"
        selectedProps={selectedProps}
        viewport={viewport}
        defaultValue={t.styleInputDefault}
        onUpdateSelectedProp={onUpdateSelectedProp}
      />
      <TextControl
        label={t.styleFeedbackKey}
        propKey="name"
        selectedProps={selectedProps}
        viewport={viewport}
        defaultValue="email"
        placeholder="email"
        onUpdateSelectedProp={onUpdateSelectedProp}
      />
      <ColorControl
        label={t.styleTextColor}
        propKey="textColor"
        selectedProps={selectedProps}
        viewport={viewport}
        fallback="#111827"
        onUpdateSelectedProp={onUpdateSelectedProp}
      />
      <ColorControl
        label={t.styleBackgroundColor}
        propKey="backgroundColor"
        selectedProps={selectedProps}
        viewport={viewport}
        fallback="#ffffff"
        onUpdateSelectedProp={onUpdateSelectedProp}
      />
      <ColorControl
        label={t.styleBorderColor}
        propKey="borderColor"
        selectedProps={selectedProps}
        viewport={viewport}
        fallback="#d4d4d8"
        onUpdateSelectedProp={onUpdateSelectedProp}
      />
      <NumberControl
        label={t.styleFontSize}
        propKey="fontSize"
        selectedProps={selectedProps}
        viewport={viewport}
        min={8}
        max={80}
        onUpdateSelectedProp={onUpdateSelectedProp}
      />
      <Field label={t.styleFontFamily}>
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
      <Field label={t.styleFontWeight}>
        <NativeSelect
          value={getStringValue(selectedProps, "fontWeight", viewport) || "400"}
          onChange={(event) =>
            onUpdateSelectedProp("fontWeight", event.target.value)
          }
        >
          <option value="400">{t.styleWeightRegular}</option>
          <option value="500">{t.styleWeightMedium}</option>
          <option value="600">{t.styleWeightSemibold}</option>
          <option value="700">{t.styleWeightBold}</option>
        </NativeSelect>
      </Field>
      <TextControl
        label={t.styleLineHeight}
        propKey="lineHeight"
        selectedProps={selectedProps}
        viewport={viewport}
        defaultValue="normal"
        onUpdateSelectedProp={onUpdateSelectedProp}
      />
      <TextControl
        label={t.styleLetterSpacing}
        propKey="letterSpacing"
        selectedProps={selectedProps}
        viewport={viewport}
        defaultValue="normal"
        onUpdateSelectedProp={onUpdateSelectedProp}
      />
      <NumberControl
        label={t.styleCornerRadius}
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
  const t = useTranslations()

  return (
    <div className="grid gap-3">
      <TextControl
        label={t.styleSourceUrl}
        propKey="src"
        selectedProps={selectedProps}
        viewport={viewport}
        defaultValue=""
        placeholder="https://..."
        onUpdateSelectedProp={onUpdateSelectedProp}
      />
      {!isVideo ? (
        <TextControl
          label={t.styleAltText}
          propKey="alt"
          selectedProps={selectedProps}
          viewport={viewport}
          defaultValue=""
          placeholder={t.styleDescribeImage}
          onUpdateSelectedProp={onUpdateSelectedProp}
        />
      ) : null}
      <Field label={t.styleObjectFit}>
        <NativeSelect
          value={
            getStringValue(selectedProps, "objectFit", viewport) ||
            (isVideo ? "contain" : "cover")
          }
          onChange={(event) =>
            onUpdateSelectedProp("objectFit", event.target.value)
          }
        >
          <option value="cover">{t.styleObjectFitCover}</option>
          <option value="contain">{t.styleObjectFitContain}</option>
          <option value="fill">{t.styleObjectFitFill}</option>
        </NativeSelect>
      </Field>
      <NumberControl
        label={t.styleCornerRadius}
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
  const t = useTranslations()

  return (
    <div className="grid gap-3">
      <ColorControl
        label={t.styleBackgroundColor}
        propKey="backgroundColor"
        selectedProps={selectedProps}
        viewport={viewport}
        fallback="#ffffff"
        onUpdateSelectedProp={onUpdateSelectedProp}
      />
      <ColorControl
        label={t.styleBorderColor}
        propKey="borderColor"
        selectedProps={selectedProps}
        viewport={viewport}
        fallback="#d4d4d8"
        onUpdateSelectedProp={onUpdateSelectedProp}
      />
      <ColorControl
        label={t.styleTextColor}
        propKey="textColor"
        selectedProps={selectedProps}
        viewport={viewport}
        fallback="#111827"
        onUpdateSelectedProp={onUpdateSelectedProp}
      />
      <NumberControl
        label={t.stylePadding}
        propKey="padding"
        selectedProps={selectedProps}
        viewport={viewport}
        max={160}
        onUpdateSelectedProp={onUpdateSelectedProp}
      />
      <NumberControl
        label={t.styleHorizontalPadding}
        propKey="paddingX"
        selectedProps={selectedProps}
        viewport={viewport}
        max={160}
        onUpdateSelectedProp={onUpdateSelectedProp}
      />
      <NumberControl
        label={t.styleVerticalPadding}
        propKey="paddingY"
        selectedProps={selectedProps}
        viewport={viewport}
        max={160}
        onUpdateSelectedProp={onUpdateSelectedProp}
      />
      {!isPageCanvas ? (
        <NumberControl
          label={t.styleCornerRadius}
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
        label={t.styleContentAlignment}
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
        label={t.styleGap}
        propKey="gap"
        selectedProps={selectedProps}
        viewport={viewport}
        max={160}
        onUpdateSelectedProp={onUpdateSelectedProp}
      />
      {!isPageCanvas ? (
        <>
          <NumberControl
            label={t.styleMaxWidth}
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
            {t.styleFullWidth}
          </label>
          <NumberControl
            label={t.styleWidth}
            propKey="width"
            selectedProps={selectedProps}
            viewport={viewport}
            max={2400}
            step={10}
            onUpdateSelectedProp={onUpdateSelectedProp}
          />
          <NumberControl
            label={t.styleMinWidth}
            propKey="minWidth"
            selectedProps={selectedProps}
            viewport={viewport}
            max={2400}
            step={10}
            onUpdateSelectedProp={onUpdateSelectedProp}
          />
          <NumberControl
            label={t.styleMinHeight}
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

export function BlockStyleInspector({
  selectedNodeId,
  selectedNode,
  selectedProps,
  selectedType,
  viewport,
  onUpdateSelectedProp,
  onClearViewportOverrides,
}: BlockStyleInspectorProps) {
  const t = useTranslations()

  return (
    <div className="grid gap-4">
      {selectedNode && viewport !== "desktop" ? (
        <Button size="sm" variant="outline" onClick={onClearViewportOverrides}>
          {t.styleClearViewportOverrides(getViewportLabel(viewport, t))}
        </Button>
      ) : null}

      {!selectedNode ? (
        <p className="text-xs leading-5 text-muted-foreground">
          {t.styleSelectElementHint}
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

      {selectedType === "CanvasBlock" ||
      selectedType === "Canvas" ||
      selectedType === "FormBlock" ||
      selectedType === "div" ? (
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
