import type { Node as CraftNode, Options } from "@craftjs/core"

export type CraftEditorQuery = Parameters<
  NonNullable<Options["onNodesChange"]>
>[0]

export type CraftEditorState = {
  selectedNodeId?: string
  nodes: Record<string, CraftNode>
}

export function getCraftEditorState(query: CraftEditorQuery): CraftEditorState {
  return {
    selectedNodeId: query.getEvent("selected").first() ?? undefined,
    nodes: { ...query.getNodes() } as Record<string, CraftNode>,
  }
}
