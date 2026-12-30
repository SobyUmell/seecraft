import type { Node } from "@craftjs/core"
import { type EditorViewport } from "@/entities/block"

type UpdateSelectedProp = (
  key: string,
  value: boolean | number | string
) => void

export type BlockStyleInspectorProps = {
  selectedNodeId?: string
  selectedNode: Node | null
  selectedProps?: Record<string, unknown>
  selectedType?: string
  viewport: EditorViewport
  onUpdateSelectedProp: UpdateSelectedProp
  onClearViewportOverrides: () => void
}

export type ControlProps = {
  selectedProps?: Record<string, unknown>
  viewport: EditorViewport
  onUpdateSelectedProp: UpdateSelectedProp
}
