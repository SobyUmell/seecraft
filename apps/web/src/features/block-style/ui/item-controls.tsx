"use client"

import type { BlockItem } from "@/entities/block"
import { useTranslations } from "@/shared/i18n"
import { Field } from "@/shared/ui"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Icons } from "@workspace/ui/icons"

type ItemControlsProps = {
  items: BlockItem[]
  onChange: (items: BlockItem[]) => void
}

export function ItemControls({ items, onChange }: ItemControlsProps) {
  const t = useTranslations()
  function update(index: number, patch: Partial<BlockItem>) {
    onChange(
      items.map((item, i) => (i === index ? { ...item, ...patch } : item))
    )
  }
  return (
    <>
      {items.map((item, index) => (
        <div key={index} className="grid gap-2 rounded-xl border p-3">
          <div className="flex items-end gap-2">
            <Field label={t.libraryItemTitle + " " + (index + 1)}>
              <Input
                value={item.title}
                onChange={(event) =>
                  update(index, { title: event.target.value })
                }
              />
            </Field>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={t.delete + " " + (index + 1)}
              disabled={items.length === 1}
              onClick={() => onChange(items.filter((_, i) => i !== index))}
            >
              <Icons.trash2 className="size-4" />
            </Button>
          </div>
          <Field label={t.libraryItemBody + " " + (index + 1)}>
            <textarea
              className="rounded-lg border bg-background p-2 text-sm text-foreground"
              rows={3}
              value={item.body}
              onChange={(event) => update(index, { body: event.target.value })}
            />
          </Field>
        </div>
      ))}
      <Button
        variant="outline"
        type="button"
        onClick={() =>
          onChange([
            ...items,
            { title: t.libraryItemTitle + " " + (items.length + 1), body: "" },
          ])
        }
      >
        <Icons.plus className="size-4" />
        {t.libraryAdd}
      </Button>
    </>
  )
}
