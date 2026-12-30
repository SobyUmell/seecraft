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

export function ButtonBlockControls({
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
