"use client"

import type { Node } from "@craftjs/core"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Field, NativeSelect } from "./editor-form-controls"
import { getNodeLabel } from "./editor-node-utils"
import {
  fontFamilyOptions,
  getBooleanValue,
  getNumericValue,
  getStringValue,
  type EditorViewport,
} from "./editor-responsive"

type UpdateSelectedProp = (
  key: string,
  value: boolean | number | string
) => void

type ToolboxStyleInspectorProps = {
  selectedNodeId?: string
  selectedNode: Node | null
  selectedProps?: Record<string, unknown>
  selectedType?: string
  viewport: EditorViewport
  onUpdateSelectedProp: UpdateSelectedProp
  onClearViewportOverrides: () => void
}

type ControlProps = {
  selectedProps?: Record<string, unknown>
  viewport: EditorViewport
  onUpdateSelectedProp: UpdateSelectedProp
}

const defaultFontFamily = "Inter, sans-serif"

function TextBlockControls({
  selectedProps,
  viewport,
  onUpdateSelectedProp,
}: ControlProps) {
  return (
    <div className="grid gap-3">
      <Field label="Text">
        <Input
          value={getStringValue(selectedProps, "text", viewport)}
          onChange={(event) => onUpdateSelectedProp("text", event.target.value)}
        />
      </Field>
      <Field label="Font size">
        <Input
          type="number"
          value={getNumericValue(selectedProps, "fontSize", viewport) ?? ""}
          onChange={(event) =>
            onUpdateSelectedProp("fontSize", Number(event.target.value || 0))
          }
        />
      </Field>
      <Field label="Text color">
        <Input
          value={getStringValue(selectedProps, "color", viewport)}
          onChange={(event) =>
            onUpdateSelectedProp("color", event.target.value)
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
            onUpdateSelectedProp("fontFamily", event.target.value)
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
          value={getStringValue(selectedProps, "fontWeight", viewport) || "400"}
          onChange={(event) =>
            onUpdateSelectedProp("fontWeight", event.target.value)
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
          value={getStringValue(selectedProps, "textAlign", viewport) || "left"}
          onChange={(event) =>
            onUpdateSelectedProp("textAlign", event.target.value)
          }
        >
          <option value="left">Left</option>
          <option value="center">Center</option>
          <option value="right">Right</option>
        </NativeSelect>
      </Field>
      <Field label="Line height">
        <Input
          value={getStringValue(selectedProps, "lineHeight", viewport)}
          onChange={(event) =>
            onUpdateSelectedProp("lineHeight", event.target.value)
          }
        />
      </Field>
      <Field label="Letter spacing">
        <Input
          value={getStringValue(selectedProps, "letterSpacing", viewport)}
          onChange={(event) =>
            onUpdateSelectedProp("letterSpacing", event.target.value)
          }
        />
      </Field>
    </div>
  )
}

function ButtonBlockControls({
  selectedProps,
  viewport,
  onUpdateSelectedProp,
}: ControlProps) {
  return (
    <div className="grid gap-3">
      <Field label="Label">
        <Input
          value={getStringValue(selectedProps, "text", viewport)}
          onChange={(event) => onUpdateSelectedProp("text", event.target.value)}
        />
      </Field>
      <Field label="Variant">
        <NativeSelect
          value={
            getStringValue(selectedProps, "variant", viewport) || "default"
          }
          onChange={(event) =>
            onUpdateSelectedProp("variant", event.target.value)
          }
        >
          <option value="default">Default</option>
          <option value="outline">Outline</option>
          <option value="secondary">Secondary</option>
        </NativeSelect>
      </Field>
      <Field label="Background color">
        <Input
          value={getStringValue(selectedProps, "backgroundColor", viewport)}
          onChange={(event) =>
            onUpdateSelectedProp("backgroundColor", event.target.value)
          }
        />
      </Field>
      <Field label="Text color">
        <Input
          value={getStringValue(selectedProps, "textColor", viewport)}
          onChange={(event) =>
            onUpdateSelectedProp("textColor", event.target.value)
          }
        />
      </Field>
      <Field label="Font size">
        <Input
          type="number"
          value={getNumericValue(selectedProps, "fontSize", viewport) ?? ""}
          onChange={(event) =>
            onUpdateSelectedProp("fontSize", Number(event.target.value || 0))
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
            onUpdateSelectedProp("fontFamily", event.target.value)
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
          value={getStringValue(selectedProps, "fontWeight", viewport) || "500"}
          onChange={(event) =>
            onUpdateSelectedProp("fontWeight", event.target.value)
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
          value={getNumericValue(selectedProps, "borderRadius", viewport) ?? ""}
          onChange={(event) =>
            onUpdateSelectedProp(
              "borderRadius",
              Number(event.target.value || 0)
            )
          }
        />
      </Field>
      <Field label="Horizontal padding">
        <Input
          type="number"
          value={getNumericValue(selectedProps, "paddingX", viewport) ?? ""}
          onChange={(event) =>
            onUpdateSelectedProp("paddingX", Number(event.target.value || 0))
          }
        />
      </Field>
      <Field label="Vertical padding">
        <Input
          type="number"
          value={getNumericValue(selectedProps, "paddingY", viewport) ?? ""}
          onChange={(event) =>
            onUpdateSelectedProp("paddingY", Number(event.target.value || 0))
          }
        />
      </Field>
      <label className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
        <input
          type="checkbox"
          checked={getBooleanValue(selectedProps, "fullWidth", viewport)}
          onChange={(event) =>
            onUpdateSelectedProp("fullWidth", event.target.checked)
          }
        />
        Full width button
      </label>
    </div>
  )
}

function InputBlockControls({
  selectedProps,
  viewport,
  onUpdateSelectedProp,
}: ControlProps) {
  return (
    <div className="grid gap-3">
      <Field label="Placeholder">
        <Input
          value={getStringValue(selectedProps, "placeholder", viewport)}
          onChange={(event) =>
            onUpdateSelectedProp("placeholder", event.target.value)
          }
        />
      </Field>
      <Field label="Text color">
        <Input
          value={getStringValue(selectedProps, "textColor", viewport)}
          onChange={(event) =>
            onUpdateSelectedProp("textColor", event.target.value)
          }
        />
      </Field>
      <Field label="Background color">
        <Input
          value={getStringValue(selectedProps, "backgroundColor", viewport)}
          onChange={(event) =>
            onUpdateSelectedProp("backgroundColor", event.target.value)
          }
        />
      </Field>
      <Field label="Border color">
        <Input
          value={getStringValue(selectedProps, "borderColor", viewport)}
          onChange={(event) =>
            onUpdateSelectedProp("borderColor", event.target.value)
          }
        />
      </Field>
      <Field label="Font size">
        <Input
          type="number"
          value={getNumericValue(selectedProps, "fontSize", viewport) ?? ""}
          onChange={(event) =>
            onUpdateSelectedProp("fontSize", Number(event.target.value || 0))
          }
        />
      </Field>
      <Field label="Corner radius">
        <Input
          type="number"
          value={getNumericValue(selectedProps, "borderRadius", viewport) ?? ""}
          onChange={(event) =>
            onUpdateSelectedProp(
              "borderRadius",
              Number(event.target.value || 0)
            )
          }
        />
      </Field>
    </div>
  )
}

function CanvasControls({
  selectedProps,
  viewport,
  onUpdateSelectedProp,
}: ControlProps) {
  return (
    <div className="grid gap-3">
      <Field label="Background color">
        <Input
          value={getStringValue(selectedProps, "backgroundColor", viewport)}
          onChange={(event) =>
            onUpdateSelectedProp("backgroundColor", event.target.value)
          }
        />
      </Field>
      <Field label="Border color">
        <Input
          value={getStringValue(selectedProps, "borderColor", viewport)}
          onChange={(event) =>
            onUpdateSelectedProp("borderColor", event.target.value)
          }
        />
      </Field>
      <Field label="Text color">
        <Input
          value={getStringValue(selectedProps, "textColor", viewport)}
          onChange={(event) =>
            onUpdateSelectedProp("textColor", event.target.value)
          }
        />
      </Field>
      <Field label="Padding">
        <Input
          type="number"
          value={getNumericValue(selectedProps, "padding", viewport) ?? ""}
          onChange={(event) =>
            onUpdateSelectedProp("padding", Number(event.target.value || 0))
          }
        />
      </Field>
      <Field label="Corner radius">
        <Input
          type="number"
          value={getNumericValue(selectedProps, "borderRadius", viewport) ?? ""}
          onChange={(event) =>
            onUpdateSelectedProp(
              "borderRadius",
              Number(event.target.value || 0)
            )
          }
        />
      </Field>
      <Field label="Max width">
        <Input
          type="number"
          value={getNumericValue(selectedProps, "maxWidth", viewport) ?? ""}
          onChange={(event) =>
            onUpdateSelectedProp("maxWidth", Number(event.target.value || 0))
          }
        />
      </Field>
      <Field label="Min height">
        <Input
          type="number"
          value={getNumericValue(selectedProps, "minHeight", viewport) ?? ""}
          onChange={(event) =>
            onUpdateSelectedProp("minHeight", Number(event.target.value || 0))
          }
        />
      </Field>
      <Field label="Custom classes">
        <Input
          value={getStringValue(selectedProps, "className", viewport)}
          onChange={(event) =>
            onUpdateSelectedProp("className", event.target.value)
          }
        />
      </Field>
    </div>
  )
}

export function ToolboxStyleInspector({
  selectedNodeId,
  selectedNode,
  selectedProps,
  selectedType,
  viewport,
  onUpdateSelectedProp,
  onClearViewportOverrides,
}: ToolboxStyleInspectorProps) {
  return (
    <div className="grid gap-4">
      <div className="rounded-2xl border border-border/70 bg-background/70 p-3">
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
      </div>

      {selectedNode && viewport !== "desktop" ? (
        <Button size="sm" variant="outline" onClick={onClearViewportOverrides}>
          Clear {viewport} overrides
        </Button>
      ) : null}

      {!selectedNode ? (
        <p className="text-xs leading-5 text-muted-foreground">
          Select something on the canvas to tune content, colors, spacing, and
          responsive overrides.
        </p>
      ) : null}

      {selectedType === "TextBlock" ? (
        <TextBlockControls
          selectedProps={selectedProps}
          viewport={viewport}
          onUpdateSelectedProp={onUpdateSelectedProp}
        />
      ) : null}

      {selectedType === "ButtonBlock" ? (
        <ButtonBlockControls
          selectedProps={selectedProps}
          viewport={viewport}
          onUpdateSelectedProp={onUpdateSelectedProp}
        />
      ) : null}

      {selectedType === "InputBlock" ? (
        <InputBlockControls
          selectedProps={selectedProps}
          viewport={viewport}
          onUpdateSelectedProp={onUpdateSelectedProp}
        />
      ) : null}

      {selectedType === "Canvas" || selectedType === "div" ? (
        <CanvasControls
          selectedProps={selectedProps}
          viewport={viewport}
          onUpdateSelectedProp={onUpdateSelectedProp}
        />
      ) : null}
    </div>
  )
}
