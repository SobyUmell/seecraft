"use client"

import { getBooleanValue } from "@/entities/block"
import { useTranslations } from "@/shared/i18n"
import type { ControlProps } from "./control-types"
import { NumberControl } from "./number-control"

export function SizeControls({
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
