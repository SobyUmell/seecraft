"use client"

import { useEditor } from "@craftjs/core"
import { useCallback, useMemo, type ReactElement } from "react"
import {
  getResolvedNodeName,
  setResponsiveProp,
  type BlockValue,
  type EditorViewport,
} from "@/entities/block"
import type { BlockConnectors } from "@/features/block-insert"
import type { CraftEditorState } from "./craft-editor-state"

type UseToolboxEditorParams = {
  viewport: EditorViewport
  craftEditorState: CraftEditorState
}

export type ToolboxEditor = {
  connectors: BlockConnectors
  selectedNodeId?: string
  selectedNode: CraftEditorState["nodes"][string] | null | undefined
  selectedProps?: Record<string, unknown>
  selectedType?: string
  totalNodes: number
  sectionCount: number
  insertComponent: (element: ReactElement) => void
  updateSelectedProp: (key: string, value: BlockValue) => void
  clearViewportOverrides: () => void
}

export function useToolboxEditor({
  viewport,
  craftEditorState,
}: UseToolboxEditorParams): ToolboxEditor {
  const { connectors, actions, query, selectedNodeId, nodes } = useEditor(
    (state) => {
      const [currentSelectedNodeId] = Array.from(state.events.selected)

      return {
        selectedNodeId: currentSelectedNodeId,
        nodes: state.nodes,
      }
    }
  )
  const liveNodes =
    Object.keys(nodes).length > 0 ? nodes : craftEditorState.nodes
  const selectedNode = selectedNodeId ? liveNodes[selectedNodeId] : null
  const selectedProps = selectedNode?.data.props as
    | Record<string, unknown>
    | undefined
  const selectedType =
    selectedNode?.data.name ?? getResolvedNodeName(selectedNode?.data.type)
  const totalNodes = Math.max(Object.keys(liveNodes).length - 1, 0)
  const sectionCount = Object.values(liveNodes).filter(
    (node) => node.id !== "ROOT" && node.data.isCanvas
  ).length

  const insertComponent = useCallback(
    (element: ReactElement) => {
      const nodeTree = query.parseReactElement(element).toNodeTree()
      actions.addNodeTree(nodeTree, "ROOT")
    },
    [actions, query]
  )

  const updateSelectedProp = useCallback(
    (key: string, value: BlockValue) => {
      if (!selectedNodeId) {
        return
      }

      actions.setProp(selectedNodeId, (props: Record<string, unknown>) =>
        setResponsiveProp(props, viewport, key, value)
      )
    },
    [actions, selectedNodeId, viewport]
  )

  const clearViewportOverrides = useCallback(() => {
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
  }, [actions, selectedNodeId, viewport])

  return useMemo(
    () => ({
      connectors,
      selectedNodeId,
      selectedNode,
      selectedProps,
      selectedType,
      totalNodes,
      sectionCount,
      insertComponent,
      updateSelectedProp,
      clearViewportOverrides,
    }),
    [
      clearViewportOverrides,
      connectors,
      insertComponent,
      sectionCount,
      selectedNode,
      selectedNodeId,
      selectedProps,
      selectedType,
      totalNodes,
      updateSelectedProp,
    ]
  )
}
