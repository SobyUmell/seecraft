"use client"

import type { EditorViewport } from "../model/viewport"
import type { ComponentProps } from "react"
import { useNode } from "@craftjs/core"
import { Icons } from "@workspace/ui/icons"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@workspace/ui/components/tabs"
import { useTranslations } from "@/shared/i18n"
import {
  getBlockWrapperStyle,
  getSizeStyles,
  resolveResponsiveProps,
} from "../lib/responsive"
import { useEditorViewport } from "../model/viewport-context"
import {
  libraryBlocks,
  readItems,
  safeLink,
  splitOptions,
  symbols,
  type LibraryKind,
  type LibraryProps,
} from "../model/library"
import { useBlockContextMenu } from "./use-block-context-menu"

type ViewProps = {
  kind: LibraryKind
  nodeId: string
  values: LibraryProps
  editing?: boolean
}

function Content({ kind, nodeId, values, editing }: ViewProps) {
  const t = useTranslations()
  const { href, backgroundColor } = values
  const text = typeof values.text === "string" ? values.text : ""
  const name = (typeof values.name === "string" && values.name.trim()) || nodeId
  const options = splitOptions(values.options)
  const inputClass =
    "block w-full rounded-xl border border-input bg-background px-3 py-2 text-inherit"
  switch (kind) {
    case "PricingBlock":
    case "TestimonialsBlock":
      return (
        <div
          className="grid gap-3"
          style={{
            gridTemplateColumns:
              "repeat(auto-fit,minmax(min(100%, 220px),1fr))",
          }}
        >
          {readItems(values.items).map(({ title, body }, i) => {
            const [price, ...notes] = body.split("\n")
            return kind === "PricingBlock" ? (
              <div
                key={i}
                style={{ backgroundColor }}
                className="rounded-2xl border border-current/10 p-6"
              >
                <strong>{title}</strong>
                <p className="my-3 text-[1.8em] font-bold tracking-tight">
                  {price}
                </p>
                <p className="whitespace-pre-wrap">{notes.join("\n")}</p>
              </div>
            ) : (
              <figure
                key={i}
                style={{ backgroundColor }}
                className="rounded-2xl p-6"
              >
                <blockquote className="text-[1.2em] leading-snug whitespace-pre-wrap">
                  “{body}”
                </blockquote>
                <figcaption className="mt-4 font-semibold">
                  — {title}
                </figcaption>
              </figure>
            )
          })}
        </div>
      )
    case "DividerBlock":
      return (
        <hr
          style={{
            borderColor: "currentColor",
            borderTopWidth: values.thickness ?? 1,
          }}
        />
      )
    case "SpacerBlock":
      return null
    case "BadgeBlock":
      return (
        <span
          className="inline-flex rounded-full px-3 py-1 font-semibold"
          style={{ backgroundColor }}
        >
          {text}
        </span>
      )
    case "LinkBlock":
      return (
        <a
          className="underline underline-offset-4"
          href={editing ? undefined : safeLink(href)}
        >
          {text}
        </a>
      )
    case "IconBlock": {
      const key =
        values.symbol && Object.hasOwn(symbols, values.symbol)
          ? (values.symbol as keyof typeof symbols)
          : "sparkles"
      const Icon = Icons[key]
      return (
        <Icon role="img" aria-label={t[symbols[key]]} className="size-[1em]" />
      )
    }
    case "CheckboxBlock":
      return (
        <label className="inline-flex items-center gap-2">
          <input
            className="size-4 accent-primary"
            type="checkbox"
            name={name}
            value="yes"
          />
          {text}
        </label>
      )
    case "TextareaBlock":
      return (
        <textarea
          rows={3}
          className={inputClass + " h-full"}
          name={name}
          placeholder={text}
          aria-label={text}
        />
      )
    case "DropdownBlock":
      return (
        <select
          defaultValue=""
          className={inputClass + " h-full"}
          name={name}
          aria-label={text}
        >
          <option value="" disabled>
            {text}
          </option>
          {options.map((option, i) => (
            <option key={i} value={option}>
              {option}
            </option>
          ))}
        </select>
      )
    case "RadioGroupBlock":
      return (
        <fieldset className="grid gap-2">
          <legend className="mb-2 font-medium">{text}</legend>
          {options.map((option, i) => (
            <label key={i} className="flex items-center gap-2">
              <input
                className="size-4 accent-primary"
                type="radio"
                name={name}
                value={option}
              />
              {option}
            </label>
          ))}
        </fieldset>
      )
    case "AccordionBlock":
      return (
        <div className="divide-y rounded-xl border px-4">
          {readItems(values.items).map(({ title, body }, i) => (
            <details key={i}>
              <summary className="cursor-pointer py-3 font-semibold">
                {title}
              </summary>
              <p className="pb-3 whitespace-pre-wrap">{body}</p>
            </details>
          ))}
        </div>
      )
    case "TabsBlock": {
      const items = readItems(values.items)
      return (
        <Tabs defaultValue="0" key={items.length}>
          <TabsList className="max-w-full justify-start overflow-x-auto">
            {items.map(({ title }, i) => (
              <TabsTrigger key={i} value={String(i)}>
                {title}
              </TabsTrigger>
            ))}
          </TabsList>
          {items.map(({ body }, i) => (
            <TabsContent
              className="whitespace-pre-wrap text-[inherit]"
              key={i}
              value={String(i)}
            >
              {body}
            </TabsContent>
          ))}
        </Tabs>
      )
    }
  }
}

export function LibraryView({
  kind,
  nodeId,
  block,
  viewport,
  editing,
  ...attributes
}: Omit<ViewProps, "values"> & {
  block: LibraryProps
  viewport: EditorViewport
} & Pick<ComponentProps<"div">, "ref" | "className" | "onContextMenu">) {
  const values: LibraryProps = resolveResponsiveProps(block, viewport)
  return (
    <div
      data-library-block={kind}
      {...attributes}
      style={{
        ...getBlockWrapperStyle(block, viewport),
        ...getSizeStyles(values),
        color: values.color,
        fontSize: values.fontSize,
        overflowWrap: "anywhere",
        ...(kind === "DividerBlock" ? { paddingBlock: 8 } : {}),
      }}
    >
      <Content kind={kind} nodeId={nodeId} values={values} editing={editing} />
    </div>
  )
}

function createEditorBlock(kind: LibraryKind) {
  function LibraryBlock(props: LibraryProps) {
    const {
      id,
      connectors: { connect, drag },
      selected,
    } = useNode((node) => ({ selected: node.events.selected }))
    const viewport = useEditorViewport()
    const onContextMenu = useBlockContextMenu(id)
    return (
      <LibraryView
        editing
        kind={kind}
        block={props}
        viewport={viewport}
        nodeId={id}
        ref={(element) => {
          if (element) connect(drag(element))
        }}
        onContextMenu={onContextMenu}
        className={`min-h-3 rounded-sm hover:ring-1 hover:ring-border [&>*]:pointer-events-none ${selected ? "ring-2 ring-ring/70" : ""} ${kind === "SpacerBlock" ? "border border-dashed border-border bg-muted/40" : ""}`}
      />
    )
  }
  LibraryBlock.craft = { displayName: kind }
  return LibraryBlock
}

export const libraryKinds = Object.keys(libraryBlocks) as LibraryKind[]
export const libraryResolver = Object.fromEntries(
  libraryKinds.map((kind) => [kind, createEditorBlock(kind)])
) as Record<LibraryKind, ReturnType<typeof createEditorBlock>>
