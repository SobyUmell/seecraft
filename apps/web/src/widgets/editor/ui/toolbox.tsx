"use client"

import { Element, useEditor } from "@craftjs/core"
import {
  ChevronDown,
  ChevronUp,
  Copy,
  Layers2,
  LayoutTemplate,
  Monitor,
  PanelTop,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  SquareMousePointer,
  Tablet,
  TextCursorInput,
  Trash2,
  Type,
} from "lucide-react"
import { useState, type ReactElement } from "react"
import { Button } from "@workspace/ui/components/button"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"
import { Input } from "@workspace/ui/components/input"
import { cn } from "@workspace/ui/lib/utils"
import { ButtonBlock, Canvas, InputBlock, TextBlock } from "./craft-nodes"
import {
  cloneNodeTree,
  getNodeKind,
  getNodeLabel,
  getResolvedNodeName,
} from "./editor-node-utils"
import {
  editorViewportOptions,
  fontFamilyOptions,
  getBooleanValue,
  getNumericValue,
  getStringValue,
  type EditorViewport,
} from "./editor-responsive"

type ToolboxProps = {
  viewport: EditorViewport
  onViewportChange: (viewport: EditorViewport) => void
}

type NativeSelectProps = React.ComponentProps<"select">
type EditorPanel = "insert" | "layers" | "style"

const defaultFontFamily = "Inter, sans-serif"
const viewportIcons: Record<EditorViewport, typeof Monitor> = {
  desktop: Monitor,
  tablet: Tablet,
  mobile: Smartphone,
}

function getLayerIcon(kind: string) {
  if (kind === "text") {
    return Type
  }

  if (kind === "button") {
    return SquareMousePointer
  }

  if (kind === "input") {
    return TextCursorInput
  }

  if (kind === "canvas") {
    return PanelTop
  }

  return LayoutTemplate
}

function Field({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <label className="grid gap-1 text-xs font-medium text-muted-foreground">
      <span>{label}</span>
      {children}
    </label>
  )
}

function NativeSelect({ className, ...props }: NativeSelectProps) {
  return (
    <select
      className={cn(
        "h-9 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50",
        className
      )}
      {...props}
    />
  )
}

function PanelButton({
  label,
  icon: Icon,
  isActive,
  onClick,
}: {
  label: string
  icon: React.ComponentType<{ className?: string }>
  isActive: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium transition-all",
        isActive
          ? "bg-foreground text-background shadow-sm"
          : "text-muted-foreground hover:bg-muted hover:text-foreground"
      )}
    >
      <Icon className="size-4" />
      {label}
    </button>
  )
}

function MetricPill({
  label,
  value,
}: {
  label: string
  value: string | number
}) {
  return (
    <div className="rounded-2xl border border-border/70 bg-background/70 px-3 py-2">
      <div className="text-[11px] tracking-[0.18em] text-muted-foreground uppercase">
        {label}
      </div>
      <div className="text-sm font-semibold text-foreground">{value}</div>
    </div>
  )
}

function SectionCard({
  title,
  description,
  children,
}: {
  title: string
  description?: string
  children: React.ReactNode
}) {
  return (
    <section className="grid gap-3 rounded-3xl border border-border/70 bg-background/70 p-4 shadow-sm dark:bg-slate-950/40">
      <div className="space-y-1">
        <div className="text-sm font-semibold text-foreground">{title}</div>
        {description ? (
          <p className="text-xs leading-5 text-muted-foreground">
            {description}
          </p>
        ) : null}
      </div>
      {children}
    </section>
  )
}

export function Toolbox({ viewport, onViewportChange }: ToolboxProps) {
  const [activePanel, setActivePanel] = useState<EditorPanel>("layers")
  const { connectors, actions, query, selectedNodeId, selectedNode, nodes } =
    useEditor((state) => {
      const [currentSelectedNodeId] = Array.from(state.events.selected)

      return {
        selectedNodeId: currentSelectedNodeId,
        selectedNode: currentSelectedNodeId
          ? state.nodes[currentSelectedNodeId]
          : null,
        nodes: state.nodes,
      }
    })

  const ViewportIcon = viewportIcons[viewport]
  const selectedProps = selectedNode?.data.props as
    | Record<string, unknown>
    | undefined
  const selectedType = getResolvedNodeName(selectedNode?.data.type)
  const totalNodes = Math.max(Object.keys(nodes).length - 1, 0)
  const sectionCount = Object.values(nodes).filter(
    (node) => node.id !== "ROOT" && node.data.isCanvas
  ).length

  function insertComponent(element: ReactElement) {
    const nodeTree = query.parseReactElement(element).toNodeTree()
    actions.addNodeTree(nodeTree, "ROOT")
  }

  function updateSelectedProp(key: string, value: boolean | number | string) {
    if (!selectedNodeId) {
      return
    }

    actions.setProp(selectedNodeId, (props: Record<string, unknown>) => {
      if (viewport === "desktop") {
        props[key] = value
        return
      }

      const responsive =
        props.responsive && typeof props.responsive === "object"
          ? { ...(props.responsive as Record<string, unknown>) }
          : {}
      const viewportProps =
        responsive[viewport] && typeof responsive[viewport] === "object"
          ? { ...(responsive[viewport] as Record<string, unknown>) }
          : {}

      viewportProps[key] = value
      responsive[viewport] = viewportProps
      props.responsive = responsive
    })
  }

  function clearViewportOverrides() {
    if (!selectedNodeId || viewport === "desktop") {
      return
    }

    actions.setProp(selectedNodeId, (props: Record<string, unknown>) => {
      if (!props.responsive || typeof props.responsive !== "object") {
        return
      }

      const responsive = { ...(props.responsive as Record<string, unknown>) }
      delete responsive[viewport]

      if (Object.keys(responsive).length === 0) {
        delete props.responsive
        return
      }

      props.responsive = responsive
    })
  }

  function duplicateNode(nodeId: string) {
    if (nodeId === "ROOT") {
      return
    }

    const parentId = nodes[nodeId]?.data.parent
    if (!parentId) {
      return
    }

    const siblingIds = nodes[parentId]?.data.nodes ?? []
    const currentIndex = siblingIds.indexOf(nodeId)
    const clonedTree = cloneNodeTree(query.node(nodeId).toNodeTree())

    actions.addNodeTree(clonedTree, parentId, currentIndex + 1)
    actions.selectNode(clonedTree.rootNodeId)
  }

  function moveNode(nodeId: string, direction: -1 | 1) {
    const parentId = nodes[nodeId]?.data.parent
    if (!parentId) {
      return
    }

    const siblingIds = nodes[parentId]?.data.nodes ?? []
    const currentIndex = siblingIds.indexOf(nodeId)
    const nextIndex = currentIndex + direction

    if (
      currentIndex === -1 ||
      nextIndex < 0 ||
      nextIndex >= siblingIds.length
    ) {
      return
    }

    actions.move(nodeId, parentId, nextIndex)
    actions.selectNode(nodeId)
  }

  function renderLayerNode(nodeId: string, depth = 0): React.ReactNode {
    const node = nodes[nodeId]
    if (!node) {
      return null
    }

    const layerIcon = getLayerIcon(getNodeKind(node))
    const LayerIcon = layerIcon
    const isSelected = selectedNodeId === nodeId
    const childIds = node.data.nodes ?? []
    const parentId = node.data.parent
    const siblingIds = parentId ? (nodes[parentId]?.data.nodes ?? []) : []
    const currentIndex = siblingIds.indexOf(nodeId)
    const isMoveUpDisabled = currentIndex <= 0
    const isMoveDownDisabled =
      currentIndex === -1 || currentIndex >= siblingIds.length - 1

    return (
      <div key={nodeId} className="grid gap-1">
        <div
          className="flex items-center gap-1"
          style={{ paddingLeft: `${depth * 14}px` }}
        >
          <button
            type="button"
            onClick={() => {
              actions.selectNode(nodeId)
              setActivePanel("style")
            }}
            className={cn(
              "flex min-w-0 flex-1 items-center gap-2 rounded-2xl border px-3 py-2 text-left transition-all",
              isSelected
                ? "border-foreground/15 bg-foreground text-background shadow-sm dark:border-white/10"
                : "border-border/60 bg-background/75 text-foreground hover:bg-muted"
            )}
          >
            <span
              className={cn(
                "grid size-7 place-items-center rounded-xl",
                isSelected
                  ? "bg-background/12 text-background"
                  : "bg-muted text-muted-foreground"
              )}
            >
              <LayerIcon className="size-3.5" />
            </span>
            <span className="min-w-0 flex-1 truncate text-sm font-medium">
              {nodeId === "ROOT" ? "Page canvas" : getNodeLabel(node)}
            </span>
            {node.data.isCanvas ? (
              <span
                className={cn(
                  "rounded-full px-2 py-1 text-[10px] tracking-[0.16em] uppercase",
                  isSelected
                    ? "bg-background/15 text-background/85"
                    : "bg-muted text-muted-foreground"
                )}
              >
                Section
              </span>
            ) : null}
          </button>

          {nodeId !== "ROOT" ? (
            <div className="flex items-center gap-1">
              <Button
                size="icon-xs"
                variant="ghost"
                disabled={isMoveUpDisabled}
                onClick={() => moveNode(nodeId, -1)}
              >
                <ChevronUp className="size-3.5" />
              </Button>
              <Button
                size="icon-xs"
                variant="ghost"
                disabled={isMoveDownDisabled}
                onClick={() => moveNode(nodeId, 1)}
              >
                <ChevronDown className="size-3.5" />
              </Button>
              <Button
                size="icon-xs"
                variant="ghost"
                onClick={() => duplicateNode(nodeId)}
              >
                <Copy className="size-3.5" />
              </Button>
              <Button
                size="icon-xs"
                variant="ghost"
                onClick={() => actions.delete(nodeId)}
              >
                <Trash2 className="size-3.5" />
              </Button>
            </div>
          ) : null}
        </div>

        {childIds.length > 0 ? (
          <div className="grid gap-1">
            {childIds.map((childId) => renderLayerNode(childId, depth + 1))}
          </div>
        ) : null}
      </div>
    )
  }

  return (
    <Card className="h-full overflow-hidden border-white/60 bg-white/80 shadow-[0_24px_70px_rgba(45,64,120,0.14)] backdrop-blur dark:border-white/10 dark:bg-slate-950/60 dark:shadow-[0_24px_70px_rgba(3,8,24,0.55)]">
      <CardHeader className="gap-4 border-b border-border/70 bg-[linear-gradient(180deg,rgba(255,255,255,0.92),rgba(248,250,252,0.78))] dark:bg-[linear-gradient(180deg,rgba(15,23,42,0.9),rgba(15,23,42,0.72))]">
        <div className="rounded-3xl border border-border/70 bg-[linear-gradient(135deg,rgba(99,102,241,0.12),rgba(56,189,248,0.08),rgba(255,255,255,0.82))] p-4 shadow-sm dark:bg-[linear-gradient(135deg,rgba(99,102,241,0.18),rgba(56,189,248,0.1),rgba(15,23,42,0.72))]">
          <div className="mb-4 flex items-start justify-between gap-3">
            <div className="space-y-1">
              <CardTitle className="text-sm">Canvas controls</CardTitle>
              <p className="text-xs leading-5 text-muted-foreground">
                Build with insert presets, inspect the layer stack, and tune
                each element for the current device breakpoint.
              </p>
            </div>
            <span className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-background/80 px-3 py-1.5 text-xs font-medium text-foreground shadow-sm">
              <ViewportIcon className="size-3.5" />
              {viewport}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {editorViewportOptions.map((option) => {
              const OptionIcon = viewportIcons[option.value]

              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => onViewportChange(option.value)}
                  className={cn(
                    "flex items-center justify-center gap-2 rounded-2xl border px-3 py-2 text-sm font-medium transition-all",
                    viewport === option.value
                      ? "border-foreground/10 bg-foreground text-background shadow-sm"
                      : "border-border/70 bg-background/70 text-muted-foreground hover:bg-background hover:text-foreground"
                  )}
                >
                  <OptionIcon className="size-4" />
                  {option.label}
                </button>
              )
            })}
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2">
            <MetricPill label="Elements" value={totalNodes} />
            <MetricPill label="Sections" value={sectionCount} />
            <MetricPill label="Selected" value={selectedNodeId ? 1 : 0} />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-border/70 bg-background/75 p-2 shadow-sm dark:bg-slate-900/70">
          <PanelButton
            label="Insert"
            icon={Sparkles}
            isActive={activePanel === "insert"}
            onClick={() => setActivePanel("insert")}
          />
          <PanelButton
            label="Layers"
            icon={Layers2}
            isActive={activePanel === "layers"}
            onClick={() => setActivePanel("layers")}
          />
          <PanelButton
            label="Style"
            icon={SlidersHorizontal}
            isActive={activePanel === "style"}
            onClick={() => setActivePanel("style")}
          />
        </div>
      </CardHeader>

      <CardContent className="h-[calc(100%-250px)] overflow-y-auto p-4">
        {activePanel === "insert" ? (
          <SectionCard
            title="Insert presets"
            description="Drag onto the stage or click to add. Each preset starts with sensible defaults and stays editable in the style inspector."
          >
            <div className="grid gap-3">
              <button
                type="button"
                onClick={() =>
                  insertComponent(
                    <TextBlock
                      text="Heading"
                      fontSize={36}
                      color="var(--foreground)"
                      fontFamily="Inter, sans-serif"
                      fontWeight="700"
                    />
                  )
                }
                ref={(ref) => {
                  if (ref) {
                    connectors.create(
                      ref,
                      <TextBlock
                        text="Heading"
                        fontSize={36}
                        color="var(--foreground)"
                        fontFamily="Inter, sans-serif"
                        fontWeight="700"
                      />
                    )
                  }
                }}
                className="group grid gap-2 rounded-3xl border border-border/70 bg-background/70 p-4 text-left shadow-sm transition-all hover:-translate-y-0.5 hover:border-foreground/15 hover:bg-background"
              >
                <div className="flex items-center justify-between">
                  <span className="grid size-9 place-items-center rounded-2xl bg-muted text-muted-foreground transition-colors group-hover:bg-foreground group-hover:text-background">
                    <Type className="size-4" />
                  </span>
                  <span className="text-[11px] tracking-[0.18em] text-muted-foreground uppercase">
                    Text
                  </span>
                </div>
                <div className="text-sm font-semibold text-foreground">
                  Heading
                </div>
                <p className="text-xs leading-5 text-muted-foreground">
                  Large display copy for hero sections and headline stacks.
                </p>
              </button>

              <button
                type="button"
                onClick={() =>
                  insertComponent(
                    <TextBlock
                      text="Paragraph text"
                      fontSize={18}
                      color="var(--muted-foreground)"
                      fontFamily="Inter, sans-serif"
                      fontWeight="400"
                    />
                  )
                }
                ref={(ref) => {
                  if (ref) {
                    connectors.create(
                      ref,
                      <TextBlock
                        text="Paragraph text"
                        fontSize={18}
                        color="var(--muted-foreground)"
                        fontFamily="Inter, sans-serif"
                        fontWeight="400"
                      />
                    )
                  }
                }}
                className="group grid gap-2 rounded-3xl border border-border/70 bg-background/70 p-4 text-left shadow-sm transition-all hover:-translate-y-0.5 hover:border-foreground/15 hover:bg-background"
              >
                <div className="flex items-center justify-between">
                  <span className="grid size-9 place-items-center rounded-2xl bg-muted text-muted-foreground transition-colors group-hover:bg-foreground group-hover:text-background">
                    <LayoutTemplate className="size-4" />
                  </span>
                  <span className="text-[11px] tracking-[0.18em] text-muted-foreground uppercase">
                    Copy
                  </span>
                </div>
                <div className="text-sm font-semibold text-foreground">
                  Paragraph
                </div>
                <p className="text-xs leading-5 text-muted-foreground">
                  Supporting body text with responsive typography controls.
                </p>
              </button>

              <button
                type="button"
                onClick={() =>
                  insertComponent(
                    <ButtonBlock
                      text="Button"
                      variant="default"
                      fontFamily="Inter, sans-serif"
                      fontWeight="500"
                      paddingX={16}
                      paddingY={10}
                    />
                  )
                }
                ref={(ref) => {
                  if (ref) {
                    connectors.create(
                      ref,
                      <ButtonBlock
                        text="Button"
                        variant="default"
                        fontFamily="Inter, sans-serif"
                        fontWeight="500"
                        paddingX={16}
                        paddingY={10}
                      />
                    )
                  }
                }}
                className="group grid gap-2 rounded-3xl border border-border/70 bg-background/70 p-4 text-left shadow-sm transition-all hover:-translate-y-0.5 hover:border-foreground/15 hover:bg-background"
              >
                <div className="flex items-center justify-between">
                  <span className="grid size-9 place-items-center rounded-2xl bg-muted text-muted-foreground transition-colors group-hover:bg-foreground group-hover:text-background">
                    <SquareMousePointer className="size-4" />
                  </span>
                  <span className="text-[11px] tracking-[0.18em] text-muted-foreground uppercase">
                    CTA
                  </span>
                </div>
                <div className="text-sm font-semibold text-foreground">
                  Button
                </div>
                <p className="text-xs leading-5 text-muted-foreground">
                  Call-to-action buttons with size, padding, and color controls.
                </p>
              </button>

              <button
                type="button"
                onClick={() =>
                  insertComponent(
                    <InputBlock placeholder="Your email" borderRadius={10} />
                  )
                }
                ref={(ref) => {
                  if (ref) {
                    connectors.create(
                      ref,
                      <InputBlock placeholder="Your email" borderRadius={10} />
                    )
                  }
                }}
                className="group grid gap-2 rounded-3xl border border-border/70 bg-background/70 p-4 text-left shadow-sm transition-all hover:-translate-y-0.5 hover:border-foreground/15 hover:bg-background"
              >
                <div className="flex items-center justify-between">
                  <span className="grid size-9 place-items-center rounded-2xl bg-muted text-muted-foreground transition-colors group-hover:bg-foreground group-hover:text-background">
                    <TextCursorInput className="size-4" />
                  </span>
                  <span className="text-[11px] tracking-[0.18em] text-muted-foreground uppercase">
                    Form
                  </span>
                </div>
                <div className="text-sm font-semibold text-foreground">
                  Input
                </div>
                <p className="text-xs leading-5 text-muted-foreground">
                  A form field for signups, contact forms, and email capture.
                </p>
              </button>

              <button
                type="button"
                onClick={() =>
                  insertComponent(
                    <Element
                      is={Canvas}
                      canvas
                      className="bg-accent/40"
                      padding={24}
                      borderRadius={24}
                      minHeight={240}
                    />
                  )
                }
                ref={(ref) => {
                  if (ref) {
                    connectors.create(
                      ref,
                      <Element
                        is={Canvas}
                        canvas
                        className="bg-accent/40"
                        padding={24}
                        borderRadius={24}
                        minHeight={240}
                      />
                    )
                  }
                }}
                className="group grid gap-2 rounded-3xl border border-border/70 bg-background/70 p-4 text-left shadow-sm transition-all hover:-translate-y-0.5 hover:border-foreground/15 hover:bg-background"
              >
                <div className="flex items-center justify-between">
                  <span className="grid size-9 place-items-center rounded-2xl bg-muted text-muted-foreground transition-colors group-hover:bg-foreground group-hover:text-background">
                    <PanelTop className="size-4" />
                  </span>
                  <span className="text-[11px] tracking-[0.18em] text-muted-foreground uppercase">
                    Layout
                  </span>
                </div>
                <div className="text-sm font-semibold text-foreground">
                  Section
                </div>
                <p className="text-xs leading-5 text-muted-foreground">
                  A nested canvas block for hero panels, cards, and grouped
                  layouts.
                </p>
              </button>
            </div>
          </SectionCard>
        ) : null}

        {activePanel === "layers" ? (
          <SectionCard
            title="Layer stack"
            description="Select any item, move it up or down, duplicate it, or delete it without leaving the tree."
          >
            <div className="flex flex-wrap items-center gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => actions.selectNode("ROOT")}
              >
                Select page canvas
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setActivePanel("insert")}
              >
                Add new element
              </Button>
            </div>
            <div className="grid gap-2">{renderLayerNode("ROOT")}</div>
          </SectionCard>
        ) : null}

        {activePanel === "style" ? (
          <div className="grid gap-4">
            <SectionCard
              title="Inspector"
              description={
                selectedNode
                  ? `Editing ${selectedNodeId === "ROOT" ? "the page canvas" : getNodeLabel(selectedNode)} for ${viewport}.`
                  : "Select any layer on the canvas or from the layer stack to edit it here."
              }
            >
              <div className="flex items-center justify-between gap-3 rounded-2xl border border-border/70 bg-background/70 p-3">
                <div>
                  <div className="text-xs tracking-[0.18em] text-muted-foreground uppercase">
                    Selected
                  </div>
                  <div className="text-sm font-semibold text-foreground">
                    {selectedNode
                      ? selectedNodeId === "ROOT"
                        ? "Page canvas"
                        : getNodeLabel(selectedNode)
                      : "Nothing selected"}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {selectedNodeId && selectedNodeId !== "ROOT" ? (
                    <>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => duplicateNode(selectedNodeId)}
                      >
                        Duplicate
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => actions.delete(selectedNodeId)}
                      >
                        Delete
                      </Button>
                    </>
                  ) : null}
                </div>
              </div>

              {selectedNode && viewport !== "desktop" ? (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={clearViewportOverrides}
                >
                  Clear {viewport} overrides
                </Button>
              ) : null}

              {!selectedNode ? (
                <p className="text-xs leading-5 text-muted-foreground">
                  Use the layer stack to pick something specific, then switch
                  back here to tune content, colors, spacing, and responsive
                  overrides.
                </p>
              ) : null}

              {selectedType === "TextBlock" ? (
                <div className="grid gap-3">
                  <Field label="Text">
                    <Input
                      value={getStringValue(selectedProps, "text", viewport)}
                      onChange={(event) =>
                        updateSelectedProp("text", event.target.value)
                      }
                    />
                  </Field>
                  <Field label="Font size">
                    <Input
                      type="number"
                      value={
                        getNumericValue(selectedProps, "fontSize", viewport) ??
                        ""
                      }
                      onChange={(event) =>
                        updateSelectedProp(
                          "fontSize",
                          Number(event.target.value || 0)
                        )
                      }
                    />
                  </Field>
                  <Field label="Text color">
                    <Input
                      value={getStringValue(selectedProps, "color", viewport)}
                      onChange={(event) =>
                        updateSelectedProp("color", event.target.value)
                      }
                    />
                  </Field>
                  <Field label="Font family">
                    <NativeSelect
                      value={
                        getStringValue(selectedProps, "fontFamily", viewport) ||
                        defaultFontFamily
                      }
                      onChange={(event) =>
                        updateSelectedProp("fontFamily", event.target.value)
                      }
                    >
                      {fontFamilyOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </NativeSelect>
                  </Field>
                  <Field label="Font weight">
                    <NativeSelect
                      value={
                        getStringValue(selectedProps, "fontWeight", viewport) ||
                        "400"
                      }
                      onChange={(event) =>
                        updateSelectedProp("fontWeight", event.target.value)
                      }
                    >
                      <option value="400">Regular</option>
                      <option value="500">Medium</option>
                      <option value="600">Semibold</option>
                      <option value="700">Bold</option>
                    </NativeSelect>
                  </Field>
                  <Field label="Alignment">
                    <NativeSelect
                      value={
                        getStringValue(selectedProps, "textAlign", viewport) ||
                        "left"
                      }
                      onChange={(event) =>
                        updateSelectedProp("textAlign", event.target.value)
                      }
                    >
                      <option value="left">Left</option>
                      <option value="center">Center</option>
                      <option value="right">Right</option>
                    </NativeSelect>
                  </Field>
                  <Field label="Line height">
                    <Input
                      value={getStringValue(
                        selectedProps,
                        "lineHeight",
                        viewport
                      )}
                      onChange={(event) =>
                        updateSelectedProp("lineHeight", event.target.value)
                      }
                    />
                  </Field>
                  <Field label="Letter spacing">
                    <Input
                      value={getStringValue(
                        selectedProps,
                        "letterSpacing",
                        viewport
                      )}
                      onChange={(event) =>
                        updateSelectedProp("letterSpacing", event.target.value)
                      }
                    />
                  </Field>
                </div>
              ) : null}

              {selectedType === "ButtonBlock" ? (
                <div className="grid gap-3">
                  <Field label="Label">
                    <Input
                      value={getStringValue(selectedProps, "text", viewport)}
                      onChange={(event) =>
                        updateSelectedProp("text", event.target.value)
                      }
                    />
                  </Field>
                  <Field label="Variant">
                    <NativeSelect
                      value={
                        getStringValue(selectedProps, "variant", viewport) ||
                        "default"
                      }
                      onChange={(event) =>
                        updateSelectedProp("variant", event.target.value)
                      }
                    >
                      <option value="default">Default</option>
                      <option value="outline">Outline</option>
                      <option value="secondary">Secondary</option>
                    </NativeSelect>
                  </Field>
                  <Field label="Background color">
                    <Input
                      value={getStringValue(
                        selectedProps,
                        "backgroundColor",
                        viewport
                      )}
                      onChange={(event) =>
                        updateSelectedProp(
                          "backgroundColor",
                          event.target.value
                        )
                      }
                    />
                  </Field>
                  <Field label="Text color">
                    <Input
                      value={getStringValue(
                        selectedProps,
                        "textColor",
                        viewport
                      )}
                      onChange={(event) =>
                        updateSelectedProp("textColor", event.target.value)
                      }
                    />
                  </Field>
                  <Field label="Font size">
                    <Input
                      type="number"
                      value={
                        getNumericValue(selectedProps, "fontSize", viewport) ??
                        ""
                      }
                      onChange={(event) =>
                        updateSelectedProp(
                          "fontSize",
                          Number(event.target.value || 0)
                        )
                      }
                    />
                  </Field>
                  <Field label="Font family">
                    <NativeSelect
                      value={
                        getStringValue(selectedProps, "fontFamily", viewport) ||
                        defaultFontFamily
                      }
                      onChange={(event) =>
                        updateSelectedProp("fontFamily", event.target.value)
                      }
                    >
                      {fontFamilyOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </NativeSelect>
                  </Field>
                  <Field label="Font weight">
                    <NativeSelect
                      value={
                        getStringValue(selectedProps, "fontWeight", viewport) ||
                        "500"
                      }
                      onChange={(event) =>
                        updateSelectedProp("fontWeight", event.target.value)
                      }
                    >
                      <option value="400">Regular</option>
                      <option value="500">Medium</option>
                      <option value="600">Semibold</option>
                      <option value="700">Bold</option>
                    </NativeSelect>
                  </Field>
                  <Field label="Corner radius">
                    <Input
                      type="number"
                      value={
                        getNumericValue(
                          selectedProps,
                          "borderRadius",
                          viewport
                        ) ?? ""
                      }
                      onChange={(event) =>
                        updateSelectedProp(
                          "borderRadius",
                          Number(event.target.value || 0)
                        )
                      }
                    />
                  </Field>
                  <Field label="Horizontal padding">
                    <Input
                      type="number"
                      value={
                        getNumericValue(selectedProps, "paddingX", viewport) ??
                        ""
                      }
                      onChange={(event) =>
                        updateSelectedProp(
                          "paddingX",
                          Number(event.target.value || 0)
                        )
                      }
                    />
                  </Field>
                  <Field label="Vertical padding">
                    <Input
                      type="number"
                      value={
                        getNumericValue(selectedProps, "paddingY", viewport) ??
                        ""
                      }
                      onChange={(event) =>
                        updateSelectedProp(
                          "paddingY",
                          Number(event.target.value || 0)
                        )
                      }
                    />
                  </Field>
                  <label className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                    <input
                      type="checkbox"
                      checked={getBooleanValue(
                        selectedProps,
                        "fullWidth",
                        viewport
                      )}
                      onChange={(event) =>
                        updateSelectedProp("fullWidth", event.target.checked)
                      }
                    />
                    Full width button
                  </label>
                </div>
              ) : null}

              {selectedType === "InputBlock" ? (
                <div className="grid gap-3">
                  <Field label="Placeholder">
                    <Input
                      value={getStringValue(
                        selectedProps,
                        "placeholder",
                        viewport
                      )}
                      onChange={(event) =>
                        updateSelectedProp("placeholder", event.target.value)
                      }
                    />
                  </Field>
                  <Field label="Text color">
                    <Input
                      value={getStringValue(
                        selectedProps,
                        "textColor",
                        viewport
                      )}
                      onChange={(event) =>
                        updateSelectedProp("textColor", event.target.value)
                      }
                    />
                  </Field>
                  <Field label="Background color">
                    <Input
                      value={getStringValue(
                        selectedProps,
                        "backgroundColor",
                        viewport
                      )}
                      onChange={(event) =>
                        updateSelectedProp(
                          "backgroundColor",
                          event.target.value
                        )
                      }
                    />
                  </Field>
                  <Field label="Border color">
                    <Input
                      value={getStringValue(
                        selectedProps,
                        "borderColor",
                        viewport
                      )}
                      onChange={(event) =>
                        updateSelectedProp("borderColor", event.target.value)
                      }
                    />
                  </Field>
                  <Field label="Font size">
                    <Input
                      type="number"
                      value={
                        getNumericValue(selectedProps, "fontSize", viewport) ??
                        ""
                      }
                      onChange={(event) =>
                        updateSelectedProp(
                          "fontSize",
                          Number(event.target.value || 0)
                        )
                      }
                    />
                  </Field>
                  <Field label="Corner radius">
                    <Input
                      type="number"
                      value={
                        getNumericValue(
                          selectedProps,
                          "borderRadius",
                          viewport
                        ) ?? ""
                      }
                      onChange={(event) =>
                        updateSelectedProp(
                          "borderRadius",
                          Number(event.target.value || 0)
                        )
                      }
                    />
                  </Field>
                </div>
              ) : null}

              {selectedType === "Canvas" || selectedType === "div" ? (
                <div className="grid gap-3">
                  <Field label="Background color">
                    <Input
                      value={getStringValue(
                        selectedProps,
                        "backgroundColor",
                        viewport
                      )}
                      onChange={(event) =>
                        updateSelectedProp(
                          "backgroundColor",
                          event.target.value
                        )
                      }
                    />
                  </Field>
                  <Field label="Border color">
                    <Input
                      value={getStringValue(
                        selectedProps,
                        "borderColor",
                        viewport
                      )}
                      onChange={(event) =>
                        updateSelectedProp("borderColor", event.target.value)
                      }
                    />
                  </Field>
                  <Field label="Text color">
                    <Input
                      value={getStringValue(
                        selectedProps,
                        "textColor",
                        viewport
                      )}
                      onChange={(event) =>
                        updateSelectedProp("textColor", event.target.value)
                      }
                    />
                  </Field>
                  <Field label="Padding">
                    <Input
                      type="number"
                      value={
                        getNumericValue(selectedProps, "padding", viewport) ??
                        ""
                      }
                      onChange={(event) =>
                        updateSelectedProp(
                          "padding",
                          Number(event.target.value || 0)
                        )
                      }
                    />
                  </Field>
                  <Field label="Corner radius">
                    <Input
                      type="number"
                      value={
                        getNumericValue(
                          selectedProps,
                          "borderRadius",
                          viewport
                        ) ?? ""
                      }
                      onChange={(event) =>
                        updateSelectedProp(
                          "borderRadius",
                          Number(event.target.value || 0)
                        )
                      }
                    />
                  </Field>
                  <Field label="Max width">
                    <Input
                      type="number"
                      value={
                        getNumericValue(selectedProps, "maxWidth", viewport) ??
                        ""
                      }
                      onChange={(event) =>
                        updateSelectedProp(
                          "maxWidth",
                          Number(event.target.value || 0)
                        )
                      }
                    />
                  </Field>
                  <Field label="Min height">
                    <Input
                      type="number"
                      value={
                        getNumericValue(selectedProps, "minHeight", viewport) ??
                        ""
                      }
                      onChange={(event) =>
                        updateSelectedProp(
                          "minHeight",
                          Number(event.target.value || 0)
                        )
                      }
                    />
                  </Field>
                  <Field label="Custom classes">
                    <Input
                      value={getStringValue(
                        selectedProps,
                        "className",
                        viewport
                      )}
                      onChange={(event) =>
                        updateSelectedProp("className", event.target.value)
                      }
                    />
                  </Field>
                </div>
              ) : null}
            </SectionCard>
          </div>
        ) : null}
      </CardContent>
    </Card>
  )
}
