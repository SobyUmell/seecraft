"use client"

import { useMemo, useState } from "react"
import { toast } from "sonner"
import { usePlan } from "@/entities/subscription"
import { isLibraryKind, libraryBlocks } from "@/entities/block"
import {
  starterLibrary,
  getSerializedNodeName,
  type EditorProjectContent,
} from "@/entities/project"
import { useTranslations } from "@/shared/i18n"
import type { SavedTemplate, TemplateInput } from "@/shared/api"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Icons } from "@workspace/ui/icons"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@workspace/ui/components/dialog"
import { useLibrary } from "./use-library"
import { Thumbnail } from "./thumbnail"

type Entry = Pick<TemplateInput, "title" | "content">
type Operation =
  | { action: "save"; item: TemplateInput }
  | { action: "rename" | "delete"; item: SavedTemplate }
type Props = {
  kind: TemplateInput["kind"]
  onChoose: (item: Entry) => void
  busy?: boolean
  capture?: (kind: TemplateInput["kind"]) => TemplateInput
  canCaptureSection?: boolean
}

export function LibraryGrid({
  kind,
  onChoose,
  busy,
  capture,
  canCaptureSection,
}: Props) {
  const t = useTranslations()
  const { pro, show } = usePlan()
  const { list, items, save, remove, rename } = useLibrary()
  const [operation, setOperation] = useState<Operation | null>(null)
  const [title, setTitle] = useState("")
  const isPage = kind === "page"
  const library = useMemo(() => starterLibrary(t), [t])
  const saved = items.filter((item) => item.kind === kind)
  const pending = save.isPending || remove.isPending || rename.isPending
  function open(op: Operation) {
    setTitle(op.item.title)
    setOperation(op)
  }
  function startSave(kind: TemplateInput["kind"]) {
    if (!capture) return
    try {
      open({ action: "save", item: capture(kind) })
    } catch {
      toast.error(t.templateError)
    }
  }
  async function confirm() {
    if (!operation || pending) return
    try {
      if (operation.action === "delete")
        await remove.mutateAsync({ id: operation.item.id })
      else if (operation.action === "rename")
        await rename.mutateAsync({
          id: operation.item.id,
          data: { title: title.trim() },
        })
      else {
        await save.mutateAsync({
          data: { ...operation.item, title: title.trim() },
        })
        toast.success(t.templateSaved)
      }
      setOperation(null)
    } catch {
      toast.error(t.templateError)
    }
  }
  function card(item: Entry, stored?: SavedTemplate) {
    const premium = Object.values(
      (item.content as EditorProjectContent).page
    ).some((node) => {
      const name = getSerializedNodeName(node.type)
      return isLibraryKind(name) && libraryBlocks[name].access === "pro"
    })

    return (
      <div
        key={stored?.id ?? item.title}
        className="relative min-w-0 rounded-xl border bg-background p-1 transition hover:border-primary/60"
      >
        <button
          disabled={busy}
          type="button"
          className="grid w-full min-w-0 grid-cols-1 gap-1 rounded-lg text-left focus-visible:ring-2 focus-visible:ring-primary"
          aria-label={
            (isPage
              ? t.templateUse
              : capture
                ? t.templateInsert
                : t.useSection) +
            " · " +
            item.title
          }
          onClick={() => (premium && !pro ? show() : onChoose(item))}
        >
          <Thumbnail content={item.content} page={isPage} />
          <span className="flex min-w-0 items-center justify-between gap-1 px-2 py-1 text-xs font-semibold">
            <span className="truncate">{item.title}</span>
            {premium ? (
              <span className="rounded bg-secondary px-1 text-[10px] text-primary">
                Pro
              </span>
            ) : (
              <Icons.plus className="size-3.5 shrink-0 text-primary" />
            )}
          </span>
        </button>
        {stored && (
          <div className="absolute top-2 right-2 flex rounded-lg border bg-background shadow-sm">
            <Button
              size="icon"
              className="size-7"
              variant="ghost"
              aria-label={t.templateRename + " " + item.title}
              onClick={() => open({ action: "rename", item: stored })}
            >
              <Icons.pencil />
            </Button>
            <Button
              size="icon"
              className="size-7"
              variant="ghost"
              aria-label={t.delete + " " + item.title}
              onClick={() => open({ action: "delete", item: stored })}
            >
              <Icons.trash2 />
            </Button>
          </div>
        )}
      </div>
    )
  }
  const grid = isPage
    ? "grid grid-cols-1 gap-3 sm:grid-cols-3"
    : "grid grid-cols-2 gap-2"
  const deleting = operation?.action === "delete"
  const dialogTitle = deleting
    ? t.delete
    : operation?.action === "rename"
      ? t.templateRename
      : operation?.item.kind === "section"
        ? t.saveSection
        : t.savePage
  return (
    <div className="grid min-w-0 gap-4">
      {capture && (
        <div className="grid gap-2">
          <Button
            disabled={!canCaptureSection}
            onClick={() => startSave("section")}
          >
            <Icons.copy />
            {t.saveSection}
          </Button>
          {!canCaptureSection && (
            <p className="text-xs text-muted-foreground">{t.sectionHint}</p>
          )}
          <Button variant="outline" onClick={() => startSave("page")}>
            <Icons.layoutTemplate />
            {t.savePage}
          </Button>
        </div>
      )}
      {list.isLoading && <p role="status">{t.templateLoading}</p>}
      {list.isError && (
        <div role="alert">
          {t.templateError}{" "}
          <Button variant="outline" onClick={() => void list.refetch()}>
            {t.retry}
          </Button>
        </div>
      )}
      {saved.length > 0 && (
        <div className="grid min-w-0 gap-2">
          <h3 className="text-xs font-semibold text-muted-foreground">
            {isPage ? t.savedPages : t.savedSections}
          </h3>
          <div className={grid}>{saved.map((item) => card(item, item))}</div>
        </div>
      )}
      <div className="grid min-w-0 gap-2">
        <h3 className="text-xs font-semibold text-muted-foreground">
          {isPage ? t.templateGallery : t.starterSections}
        </h3>
        <div className={grid}>
          {(isPage
            ? [...library.pages, ...library.proPages]
            : [...library.sections, ...library.proSections]
          ).map((item) => card(item))}
        </div>
      </div>
      <Dialog
        open={!!operation}
        onOpenChange={(open) => {
          if (!open && !pending) setOperation(null)
        }}
      >
        <DialogContent onKeyDown={(event) => event.stopPropagation()}>
          <DialogHeader>
            <DialogTitle>{dialogTitle}</DialogTitle>
            <DialogDescription>
              {deleting
                ? t.templateRemove
                : operation?.action === "save"
                  ? t.templateSaveHint
                  : operation?.item.title}
            </DialogDescription>
          </DialogHeader>
          <form
            className="grid gap-4"
            onSubmit={(event) => {
              event.preventDefault()
              void confirm()
            }}
          >
            {deleting ? (
              <p className="break-all">{title}</p>
            ) : (
              <Input
                aria-label={t.templateName}
                placeholder={t.templateName}
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                autoFocus
                required
              />
            )}
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                disabled={pending}
                onClick={() => setOperation(null)}
              >
                {t.cancel}
              </Button>
              <Button
                type="submit"
                variant={deleting ? "destructive" : "default"}
                disabled={pending || !title.trim()}
              >
                {deleting ? t.delete : t.save}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
