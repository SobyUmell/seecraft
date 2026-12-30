"use client"

import { useTranslations } from "@/shared/i18n"
import type { ControlProps } from "./control-types"
import { NumberControl } from "./number-control"

/** Padding for blocks whose own controls lack it, and margin for every block. */
export function SpacingControls({
  selectedProps,
  viewport,
  onUpdateSelectedProp,
  withPadding,
}: ControlProps & { withPadding: boolean }) {
  const t = useTranslations()
  const fields = [
    ...(withPadding
      ? [
          { key: "paddingX", label: t.styleHorizontalPadding },
          { key: "paddingY", label: t.styleVerticalPadding },
        ]
      : []),
    { key: "marginX", label: t.styleHorizontalMargin },
    { key: "marginY", label: t.styleVerticalMargin },
  ]

  return (
    <div className="grid gap-3">
      {fields.map((field) => (
        <NumberControl
          key={field.key}
          label={field.label}
          propKey={field.key}
          selectedProps={selectedProps}
          viewport={viewport}
          max={400}
          onUpdateSelectedProp={onUpdateSelectedProp}
        />
      ))}
    </div>
  )
}
