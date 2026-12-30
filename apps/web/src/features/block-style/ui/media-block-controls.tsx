"use client"

import { getStringValue } from "@/entities/block"
import { useTranslations } from "@/shared/i18n"
import { Field, NativeSelect } from "@/shared/ui"
import type { ControlProps } from "./control-types"
import { NumberControl } from "./number-control"
import { TextControl } from "./text-control"
import { AlignmentControl } from "./alignment-control"
import { SizeControls } from "./size-controls"

export function MediaBlockControls({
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
