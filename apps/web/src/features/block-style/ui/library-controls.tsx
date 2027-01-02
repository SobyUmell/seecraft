"use client"

import {
  getStringValue,
  resolveResponsiveProps,
  readItems,
  libraryBlocks,
  symbols,
  type LibraryKind,
} from "@/entities/block"
import { ItemControls } from "./item-controls"
import { Field, NativeSelect } from "@/shared/ui"
import { Input } from "@workspace/ui/components/input"
import { useTranslations } from "@/shared/i18n"
import { AlignmentControl } from "./alignment-control"
import { ColorControl } from "./color-control"
import { SizeControls } from "./size-controls"
import { NumberControl } from "./number-control"
import type { ControlProps } from "./control-types"

export function LibraryControls({
  kind,
  ...controls
}: ControlProps & { kind: LibraryKind }) {
  const t = useTranslations()
  const { selectedProps, viewport, onUpdateSelectedProp } = controls
  const labels = {
    text: kind === "TextareaBlock" ? t.stylePlaceholder : t.styleLabel,
    href: t.libraryAddress,
    symbol: t.librarySymbol,
    name: t.libraryField,
    options: t.libraryOptions,
  }
  const definition = libraryBlocks[kind]
  return (
    <>
      <fieldset className="grid gap-3 border-b pb-4">
        <legend className="mb-3 text-sm font-semibold">
          {t[definition.title]}
        </legend>
        {definition.fields.map((key) => {
          if (key === "items")
            return (
              <ItemControls
                key={key}
                items={readItems(
                  resolveResponsiveProps(selectedProps, viewport).items
                )}
                onChange={(items) => onUpdateSelectedProp(key, items)}
              />
            )
          const value = getStringValue(selectedProps, key, viewport)
          const change = (next: string) => onUpdateSelectedProp(key, next)
          return (
            <Field label={labels[key]} key={key}>
              {key === "symbol" ? (
                <NativeSelect
                  value={value}
                  onChange={(event) => change(event.target.value)}
                >
                  {Object.entries(symbols).map(([id, label]) => (
                    <option key={id} value={id}>
                      {t[label]}
                    </option>
                  ))}
                </NativeSelect>
              ) : key === "options" ? (
                <textarea
                  rows={4}
                  className="w-full rounded-xl border bg-background p-2 text-sm text-foreground"
                  value={value}
                  onChange={(event) => change(event.target.value)}
                />
              ) : (
                <Input
                  value={value}
                  placeholder={key === "href" ? "https://…" : undefined}
                  onChange={(event) => change(event.target.value)}
                />
              )}
            </Field>
          )
        })}
      </fieldset>
      {kind === "DividerBlock" ? (
        <NumberControl
          {...controls}
          label={t.libraryThickness}
          min={1}
          propKey="thickness"
        />
      ) : kind !== "SpacerBlock" ? (
        <NumberControl
          {...controls}
          label={t.styleFontSize}
          defaultValue={16}
          min={1}
          propKey="fontSize"
        />
      ) : null}
      {kind !== "SpacerBlock" && (
        <ColorControl
          {...controls}
          label={
            kind === "DividerBlock" ? t.styleBorderColor : t.styleTextColor
          }
          propKey="color"
        />
      )}
      {(kind === "BadgeBlock" || definition.access === "pro") && (
        <ColorControl
          {...controls}
          label={t.styleBackgroundColor}
          propKey="backgroundColor"
        />
      )}
      <AlignmentControl {...controls} />
      <SizeControls {...controls} />
    </>
  )
}
