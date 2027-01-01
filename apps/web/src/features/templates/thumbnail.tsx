import { getSerializedNodeName, type SerializedTree } from "@/entities/project"

// Static miniatures avoid instantiating editors, forms or media players in cards.
export function Thumbnail({
  content,
  page,
}: {
  content: Record<string, unknown>
  page: boolean
}) {
  const tree = content.page as SerializedTree
  const root = tree.ROOT
  const parts = page ? root?.nodes?.map((id) => tree[id]) : [root]
  return (
    <span
      aria-hidden
      className={`flex min-w-0 flex-col gap-1 overflow-hidden rounded-lg bg-muted/50 p-1 ${page ? "h-44" : "h-24"}`}
    >
      {(parts?.length ? parts : [root])
        .slice(0, page ? 3 : 1)
        .map((part, i) => {
          const blocks = part?.nodes?.length
            ? part.nodes.map((id) => tree[id])
            : [part]
          const heading = blocks.find(
            (b) => getSerializedNodeName(b?.type) === "TextBlock"
          )
          const form = getSerializedNodeName(part?.type) === "FormBlock"
          const bg = String(part?.props?.backgroundColor ?? "#edf0ff")
          const ink = String(
            heading?.props?.color ?? part?.props?.textColor ?? "#2e386a"
          )
          const label =
            heading?.props?.text ??
            part?.props?.text ??
            part?.props?.placeholder ??
            part?.displayName
          return (
            <span
              key={i}
              style={{ backgroundColor: bg, color: ink }}
              className={`flex min-h-0 flex-col justify-center gap-1.5 overflow-hidden rounded-md px-3 ${i === 0 ? "flex-[2]" : "flex-1"}`}
            >
              {i === 0 && (
                <span className="h-1 w-6 rounded-full bg-current opacity-60" />
              )}
              <span className="line-clamp-2 text-[11px] leading-tight font-bold">
                {String(label ?? "")}
              </span>
              {form ? (
                <span className="flex gap-1">
                  <span className="h-2 w-2/3 rounded border bg-white" />
                  <span className="h-2 w-1/4 rounded bg-primary" />
                </span>
              ) : (
                <span className="h-1 w-2/3 shrink-0 rounded-full bg-current opacity-25" />
              )}
            </span>
          )
        })}
    </span>
  )
}
