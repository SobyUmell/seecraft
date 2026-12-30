"use client"

import { getStringValue } from "@/entities/block"
import { useTranslations } from "@/shared/i18n"
import { Field, NativeSelect } from "@/shared/ui"
import type { ControlProps } from "./control-types"

export function AlignmentControl({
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

export function DirectionControl({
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
