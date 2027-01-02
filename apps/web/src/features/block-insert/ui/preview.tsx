import { Icons } from "@workspace/ui/icons"

export function Preview({ id }: { id: string }) {
  const line = "h-1 rounded-full bg-current"
  switch (id) {
    case "pricing":
      return (
        <span className="flex gap-1">
          {[1, 2].map((n) => (
            <span
              key={n}
              className="grid w-9 gap-1 rounded border border-primary/30 bg-white p-1 text-center text-xs font-bold text-primary"
            >
              ₽<span className={line} />
            </span>
          ))}
        </span>
      )
    case "testimonials":
      return (
        <span className="flex items-center gap-1 rounded-lg bg-white px-2 text-primary">
          <span className="text-3xl">“</span>
          <span className="grid w-12 gap-1">
            <span className={line} />
            <span className={line + " w-7 opacity-50"} />
          </span>
        </span>
      )
    case "heading":
      return (
        <span className="text-3xl font-bold tracking-tight text-foreground">
          Aa
        </span>
      )
    case "paragraph":
      return (
        <div className="grid w-16 gap-1 text-foreground/60">
          <span className={line} />
          <span className={line} />
          <span className={line + " w-10"} />
        </div>
      )
    case "button":
      return (
        <span className="grid h-6 w-16 place-items-center rounded-lg bg-primary text-primary-foreground shadow-sm">
          <Icons.arrowRight className="size-4" />
        </span>
      )
    case "icon":
      return <Icons.sparkles className="size-7" />
    case "badge":
      return (
        <span className="flex items-center gap-1 rounded-full bg-primary/15 px-2 py-1">
          <span className="size-1.5 rounded-full bg-current" />
          <span className={line + " w-6"} />
        </span>
      )
    case "link":
      return (
        <span className="flex items-center gap-1 border-b">
          <span className={line + " w-8"} />
          <Icons.externalLink className="size-3" />
        </span>
      )
    case "image":
      return (
        <svg
          viewBox="0 0 64 36"
          className="w-16 rounded-md bg-primary/10"
          fill="currentColor"
        >
          <circle cx="46" cy="10" r="5" opacity=".55" />
          <path d="M0 32 22 9 49 36H0Z" />
          <path d="M25 36 49 18 64 32V36Z" opacity=".6" />
        </svg>
      )
    case "video":
      return (
        <span className="grid h-9 w-16 place-items-center rounded-md bg-foreground text-background">
          <svg viewBox="0 0 16 16" className="size-4" fill="currentColor">
            <path d="M3 1 15 8 3 15Z" />
          </svg>
        </span>
      )
    case "section":
      return (
        <span className="grid h-9 w-20 grid-cols-2 gap-1 rounded-md border border-dashed border-current p-1">
          <span className="rounded bg-primary/20" />
          <span className="rounded bg-primary/10" />
        </span>
      )
    case "divider":
      return <span className="h-px w-20 bg-current" />
    case "spacer":
      return (
        <span className="grid w-16 justify-center border-y border-dashed border-current">
          <Icons.moveVertical className="size-7 stroke-1" />
        </span>
      )
    case "form":
      return (
        <span className="grid w-16 gap-1">
          <span className="h-2 rounded border border-primary/40 bg-background" />
          <span className="h-2 rounded border border-primary/40 bg-background" />
          <span className="h-2 w-8 rounded bg-current" />
        </span>
      )
    case "checkbox":
      return (
        <span className="flex items-center gap-2">
          <span className="grid size-4 place-items-center rounded bg-primary text-xs text-primary-foreground">
            ✓
          </span>
          <span className={line + " w-10 text-foreground/50"} />
        </span>
      )
    case "radio":
      return (
        <span className="grid gap-1">
          {[true, false].map((active) => (
            <span key={String(active)} className="flex items-center gap-2">
              <span
                className={
                  "size-3 rounded-full border border-current bg-clip-content p-0.5 " +
                  (active ? "bg-primary" : "")
                }
              />
              <span className={line + " w-10 text-foreground/50"} />
            </span>
          ))}
        </span>
      )
    case "tabs":
      return (
        <span className="grid h-9 w-20 grid-cols-3 gap-1 rounded border border-primary/20 bg-background p-1">
          <span className="h-2 rounded bg-primary" />
          <span className="h-2 rounded bg-primary/20" />
          <span className="h-2 rounded bg-primary/20" />
          <span className="col-span-3 h-3 rounded bg-primary/10" />
        </span>
      )
    case "accordion":
      return (
        <span className="grid w-20 gap-1">
          {[0, 1].map((n) => (
            <span
              key={n}
              className="flex items-center justify-between rounded border border-primary/20 bg-background px-1"
            >
              <span className={line + " w-8"} />
              <Icons.chevronDown className="size-3" />
            </span>
          ))}
        </span>
      )
    default:
      return (
        <span
          className={
            "flex w-20 justify-between rounded-md border border-primary/50 bg-background p-1.5 " +
            (id === "textarea" ? "h-9" : "h-6")
          }
        >
          <span className="h-2.5 w-px bg-current" />
          {id === "dropdown" && <Icons.chevronDown className="size-3" />}
        </span>
      )
  }
}
