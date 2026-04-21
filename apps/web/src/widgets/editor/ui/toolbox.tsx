"use client"

import { useEditor } from "@craftjs/core"
import type { ReactElement } from "react"
import { Button } from "@workspace/ui/components/button"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"
import { Input } from "@workspace/ui/components/input"
import { ButtonBlock, Canvas, InputBlock, TextBlock } from "./craft-nodes"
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
const defaultFontFamily = "Inter, sans-serif"

function getResolvedName(type: unknown) {
  if (!type) {
    return undefined
  }

  if (typeof type === "string") {
    return type
  }

  if (typeof type === "object" && "resolvedName" in type) {
    return typeof type.resolvedName === "string" ? type.resolvedName : undefined
  }

  return undefined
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
      className={[
        "h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      {...props}
    />
  )
}

export function Toolbox({ viewport, onViewportChange }: ToolboxProps) {
  const { connectors, actions, query, selectedNodeId, selectedNode } =
    useEditor((state) => {
      const [currentSelectedNodeId] = Array.from(state.events.selected)

      return {
        selectedNodeId: currentSelectedNodeId,
        selectedNode: currentSelectedNodeId
          ? state.nodes[currentSelectedNodeId]
          : null,
      }
    })

  const selectedProps = selectedNode?.data.props as
    | Record<string, unknown>
    | undefined
  const selectedType = getResolvedName(selectedNode?.data.type)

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

  return (
    <Card className="h-full overflow-hidden">
      <CardHeader>
        <CardTitle className="text-sm">Editor controls</CardTitle>
      </CardHeader>
      <CardContent className="grid h-[calc(100%-56px)] gap-6 overflow-y-auto pb-6">
        <section className="grid gap-2">
          <div className="text-xs font-medium text-muted-foreground">
            Viewport
          </div>
          <div className="grid grid-cols-3 gap-2">
            {editorViewportOptions.map((option) => (
              <Button
                key={option.value}
                size="sm"
                variant={viewport === option.value ? "default" : "outline"}
                onClick={() => onViewportChange(option.value)}
              >
                {option.label}
              </Button>
            ))}
          </div>
          <p className="text-xs text-muted-foreground">
            Desktop edits base styles. Tablet and mobile create overrides.
          </p>
        </section>

        <section className="grid gap-2">
          <div className="text-xs font-medium text-muted-foreground">
            Add elements
          </div>
          <Button
            variant="outline"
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
          >
            Add heading
          </Button>
          <Button
            variant="outline"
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
          >
            Add paragraph
          </Button>
          <Button
            variant="outline"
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
          >
            Add button
          </Button>
          <Button
            variant="outline"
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
          >
            Add input
          </Button>
          <Button
            variant="outline"
            onClick={() =>
              insertComponent(
                <Canvas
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
                  <Canvas
                    className="bg-accent/40"
                    padding={24}
                    borderRadius={24}
                    minHeight={240}
                  />
                )
              }
            }}
          >
            Add section
          </Button>
        </section>

        <section className="grid gap-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="text-xs font-medium text-muted-foreground">
                Selected element
              </div>
              <div className="text-sm font-medium">
                {selectedNode
                  ? (selectedNode.data.displayName ?? selectedType ?? "Element")
                  : "Nothing selected"}
              </div>
            </div>
            {selectedNodeId && selectedNodeId !== "ROOT" ? (
              <Button
                size="sm"
                variant="outline"
                onClick={() => actions.delete(selectedNodeId)}
              >
                Delete
              </Button>
            ) : null}
          </div>

          {!selectedNode ? (
            <p className="text-xs text-muted-foreground">
              Click an item on the canvas to edit its content and styles.
            </p>
          ) : null}

          {selectedNode && viewport !== "desktop" ? (
            <Button
              size="sm"
              variant="outline"
              onClick={clearViewportOverrides}
            >
              Clear {viewport} overrides
            </Button>
          ) : null}

          {selectedType === "TextBlock" ? (
            <>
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
                    getNumericValue(selectedProps, "fontSize", viewport) ?? ""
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
            </>
          ) : null}

          {selectedType === "ButtonBlock" ? (
            <>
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
                    updateSelectedProp("backgroundColor", event.target.value)
                  }
                />
              </Field>
              <Field label="Text color">
                <Input
                  value={getStringValue(selectedProps, "textColor", viewport)}
                  onChange={(event) =>
                    updateSelectedProp("textColor", event.target.value)
                  }
                />
              </Field>
              <Field label="Font size">
                <Input
                  type="number"
                  value={
                    getNumericValue(selectedProps, "fontSize", viewport) ?? ""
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
                    getNumericValue(selectedProps, "borderRadius", viewport) ??
                    ""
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
                    getNumericValue(selectedProps, "paddingX", viewport) ?? ""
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
                    getNumericValue(selectedProps, "paddingY", viewport) ?? ""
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
            </>
          ) : null}

          {selectedType === "InputBlock" ? (
            <>
              <Field label="Placeholder">
                <Input
                  value={getStringValue(selectedProps, "placeholder", viewport)}
                  onChange={(event) =>
                    updateSelectedProp("placeholder", event.target.value)
                  }
                />
              </Field>
              <Field label="Text color">
                <Input
                  value={getStringValue(selectedProps, "textColor", viewport)}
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
                    updateSelectedProp("backgroundColor", event.target.value)
                  }
                />
              </Field>
              <Field label="Border color">
                <Input
                  value={getStringValue(selectedProps, "borderColor", viewport)}
                  onChange={(event) =>
                    updateSelectedProp("borderColor", event.target.value)
                  }
                />
              </Field>
              <Field label="Font size">
                <Input
                  type="number"
                  value={
                    getNumericValue(selectedProps, "fontSize", viewport) ?? ""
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
                    getNumericValue(selectedProps, "borderRadius", viewport) ??
                    ""
                  }
                  onChange={(event) =>
                    updateSelectedProp(
                      "borderRadius",
                      Number(event.target.value || 0)
                    )
                  }
                />
              </Field>
            </>
          ) : null}

          {selectedType === "Canvas" || selectedType === "div" ? (
            <>
              <Field label="Background color">
                <Input
                  value={getStringValue(
                    selectedProps,
                    "backgroundColor",
                    viewport
                  )}
                  onChange={(event) =>
                    updateSelectedProp("backgroundColor", event.target.value)
                  }
                />
              </Field>
              <Field label="Border color">
                <Input
                  value={getStringValue(selectedProps, "borderColor", viewport)}
                  onChange={(event) =>
                    updateSelectedProp("borderColor", event.target.value)
                  }
                />
              </Field>
              <Field label="Text color">
                <Input
                  value={getStringValue(selectedProps, "textColor", viewport)}
                  onChange={(event) =>
                    updateSelectedProp("textColor", event.target.value)
                  }
                />
              </Field>
              <Field label="Padding">
                <Input
                  type="number"
                  value={
                    getNumericValue(selectedProps, "padding", viewport) ?? ""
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
                    getNumericValue(selectedProps, "borderRadius", viewport) ??
                    ""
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
                    getNumericValue(selectedProps, "maxWidth", viewport) ?? ""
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
                    getNumericValue(selectedProps, "minHeight", viewport) ?? ""
                  }
                  onChange={(event) =>
                    updateSelectedProp(
                      "minHeight",
                      Number(event.target.value || 0)
                    )
                  }
                />
              </Field>
            </>
          ) : null}
        </section>
      </CardContent>
    </Card>
  )
}
