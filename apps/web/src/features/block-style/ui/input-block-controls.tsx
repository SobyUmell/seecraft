"use client"

import {
  defaultFontFamily,
  fontFamilyOptions,
  getStringValue,
} from "@/entities/block"
import { useTranslations } from "@/shared/i18n"
import { Field, NativeSelect } from "@/shared/ui"
import type { ControlProps } from "./control-types"
import { ColorControl } from "./color-control"
import { NumberControl } from "./number-control"
import { TextControl } from "./text-control"
import { AlignmentControl } from "./alignment-control"
import { SizeControls } from "./size-controls"

export function InputBlockControls({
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
