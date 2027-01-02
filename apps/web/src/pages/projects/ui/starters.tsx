import { starterLibrary, type EditorProjectContent } from "@/entities/project"
import { useTranslations } from "@/shared/i18n"
import { Icons } from "@workspace/ui/icons"

type Starter = { title: string; content: EditorProjectContent }
export function Starters({
  onCreate,
  busy,
  onBrowse,
}: {
  onCreate: (item?: Starter) => void
  busy: boolean
  onBrowse: () => void
}) {
  const t = useTranslations()
  const pages = starterLibrary(t).pages
  return (
    <section className="mb-9">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="text-base font-bold tracking-tight">
          {t.startCreating}
        </h2>
        <button
          onClick={onBrowse}
          className="flex shrink-0 items-center gap-1 text-xs font-semibold text-primary hover:underline"
        >
          {t.allTemplates}
          <Icons.arrowRight className="size-4" />
        </button>
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <button
          disabled={busy}
          onClick={() => onCreate()}
          className="flex h-32 flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-slate-400 bg-white text-sm font-semibold transition-colors hover:border-primary hover:bg-accent"
        >
          <span className="grid size-9 place-items-center rounded-full bg-secondary text-primary">
            <Icons.plus className="size-5" />
          </span>
          {t.blankPage}
        </button>
        {pages.map((item, i) => {
          const tree = item.content.page
          const hero = tree[tree.ROOT?.nodes?.[0] ?? ""]
          const heading = tree[hero?.nodes?.[1] ?? ""]
          return (
            <button
              key={item.title}
              disabled={busy}
              onClick={() => onCreate(item)}
              className="group/start relative flex h-32 flex-col items-start justify-between overflow-hidden rounded-xl p-4 text-left focus-visible:ring-2 focus-visible:ring-offset-2"
              style={{
                backgroundColor: String(hero?.props?.backgroundColor),
                color: String(heading?.props?.color),
              }}
            >
              <svg
                aria-hidden
                className="absolute -top-4 -right-3 w-28 opacity-75 transition-transform duration-300 group-hover/start:rotate-6"
                viewBox="0 0 140 140"
                fill="none"
                stroke="currentColor"
              >
                {i === 0
                  ? Array.from({ length: 14 }, (_, j) => (
                      <ellipse
                        key={j}
                        cx="70"
                        cy="70"
                        rx="60"
                        ry="25"
                        transform={`rotate(${j * 13} 70 70)`}
                      />
                    ))
                  : i === 1
                    ? Array.from({ length: 7 }, (_, j) => (
                        <path
                          key={j}
                          strokeWidth="5"
                          d={`M${16 + j * 8} 111v-41a${54 - j * 8} ${54 - j * 8} 0 0 1 ${108 - j * 16} 0v41`}
                        />
                      ))
                    : Array.from({ length: 10 }, (_, j) => (
                        <ellipse
                          key={j}
                          fill="currentColor"
                          cy="39"
                          cx="70"
                          rx="9"
                          ry="29"
                          transform={`rotate(${j * 36} 70 70)`}
                        />
                      ))}
              </svg>
              <Icons.arrowRight className="size-5 -rotate-45" />
              <span className="relative text-sm leading-tight font-bold tracking-tight sm:text-base">
                {item.title}
              </span>
            </button>
          )
        })}
      </div>
    </section>
  )
}
