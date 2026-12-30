"use client"

import { getBooleanValue } from "@/entities/block"
import { useTranslations } from "@/shared/i18n"
import type { ControlProps } from "./control-types"
import { ColorControl } from "./color-control"
import { NumberControl } from "./number-control"
import { AlignmentControl, DirectionControl } from "./alignment-control"

export function CanvasControls({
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
