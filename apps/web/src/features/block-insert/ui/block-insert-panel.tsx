"use client"
import { useMemo, useState, type ReactElement } from "react"
import { usePlan } from "@/entities/subscription"
import { categories, type Category } from "@/entities/block"
import { useTranslations } from "@/shared/i18n"
import { getPresets } from "./presets"
import { Preview } from "./preview"

export type BlockConnectors = {
  create: (element: HTMLElement, userElement: ReactElement) => void
}

type BlockInsertPanelProps = {
  connectors: BlockConnectors
  onInsert: (element: ReactElement) => void
}

export function BlockInsertPanel({
  connectors,
  onInsert,
}: BlockInsertPanelProps) {
  const t = useTranslations()
  const { pro, show } = usePlan()
  const [search, setSearch] = useState("")
  const [category, setCategory] = useState<Category | "libraryAll">(
    "libraryAll"
  )
  const presets = useMemo(() => getPresets(t), [t])
  const query = search.trim().toLowerCase()
  const matches = presets.filter(
    (item) =>
      (category === "libraryAll" || category === item.category) &&
      [item.title, item.id, t[item.category]].some((value) =>
        value.toLowerCase().includes(query)
      )
  )
  return (
    <section aria-label={t.libraryTitle} className="grid gap-4">
      <div className="sticky -top-4 z-10 -mx-1 grid grid-cols-[1fr_auto] items-center gap-2 bg-card px-1 pt-1 pb-2">
        <label className="flex h-9 min-w-0 items-center gap-2 rounded-lg border border-input bg-background px-3 focus-within:ring-2 focus-within:ring-ring/40">
          <svg
            aria-hidden="true"
            className="size-4 shrink-0 text-muted-foreground"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <circle cx="10" cy="10" r="7" />
            <path d="m15 15 6 6" />
          </svg>
          <input
            type="search"
            aria-label={t.librarySearch}
            placeholder={t.librarySearch}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="min-w-0 flex-1 bg-transparent text-sm outline-none"
          />
        </label>
        <select
          aria-label={t.libraryTitle}
          value={category}
          onChange={(e) => setCategory(e.target.value as typeof category)}
          className="h-9 max-w-28 rounded-lg border border-input bg-background px-2 text-xs font-medium"
        >
          <option value="libraryAll">{t.libraryAll}</option>
          {categories.map((cat) => (
            <option value={cat} key={cat}>
              {t[cat]}
            </option>
          ))}
        </select>
      </div>
      {categories.map((cat) => {
        const group = matches.filter((item) => item.category === cat)
        if (!group.length) return null
        return (
          <div key={cat}>
            <h3 className="mb-2 flex items-center gap-2 text-xs font-semibold text-muted-foreground">
              {t[cat]}
              <span className="font-normal tabular-nums">{group.length}</span>
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {group.map((item) => (
                <button
                  type="button"
                  key={item.id + (pro ? "-active" : "-free")}
                  data-preset={item.id}
                  data-access={item.access}
                  data-locked={item.access === "pro" && !pro}
                  aria-label={
                    item.title + (item.access === "pro" && !pro ? " · Pro" : "")
                  }
                  ref={(ref) => {
                    if (ref && (item.access === "free" || pro))
                      connectors.create(ref, item.element)
                  }}
                  onClick={() =>
                    item.access === "pro" && !pro
                      ? show()
                      : onInsert(item.element)
                  }
                  className="group/preset min-w-0 cursor-grab rounded-lg border border-border bg-background p-1 text-left transition-colors duration-150 hover:border-primary/60 hover:text-primary focus-visible:ring-2 focus-visible:ring-primary active:cursor-grabbing data-[locked=true]:cursor-pointer"
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none grid h-14 place-items-center overflow-hidden rounded-md bg-muted/70 text-muted-foreground transition-colors duration-150 group-hover/preset:bg-accent group-hover/preset:text-primary group-focus-visible/preset:bg-accent"
                  >
                    <Preview id={item.id} />
                  </div>
                  <div className="flex items-center justify-between gap-1 px-1.5 py-1.5 text-xs font-semibold">
                    {item.title}
                    {item.access === "pro" && (
                      <span className="rounded bg-secondary px-1 text-[10px] text-primary">
                        Pro
                      </span>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>
        )
      })}
      {!matches.length && (
        <div
          role="status"
          className="grid justify-items-center gap-2 py-6 text-sm text-muted-foreground"
        >
          {t.libraryEmpty}
          <button
            type="button"
            className="text-primary underline"
            onClick={() => {
              setSearch("")
              setCategory("libraryAll")
            }}
          >
            {t.libraryClear}
          </button>
        </div>
      )}
    </section>
  )
}
