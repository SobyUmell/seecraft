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

export function TextBlockControls({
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
