"use client"

import { useEditor } from "@craftjs/core"
import { useMemo } from "react"
import {
  getLocalizedNodeKind,
  getLocalizedNodeLabel,
  getNodeKind,
  getNodeLabel,
} from "@/entities/block"
import { type CanvasNodeSummary } from "@/features/logic-designer"
import { useTranslations } from "@/shared/i18n"

export function useEditorSelection() {
  const t = useTranslations()
  const { selectedNodeId, nodes } = useEditor((state) => {
    const [currentSelectedNodeId] = Array.from(state.events.selected)

    return {
      selectedNodeId: currentSelectedNodeId,
      nodes: state.nodes,
    }
  })
  const canvasNodeSummaries = useMemo<CanvasNodeSummary[]>(() => {
    const summaries: CanvasNodeSummary[] = []

    function walk(nodeId: string, depth: number) {
      const node = nodes[nodeId]
      if (!node) {
        return
      }

      summaries.push({
        id: nodeId,
        label:
          nodeId === "ROOT"
            ? t.pageCanvas
            : getLocalizedNodeLabel(getNodeLabel(node), t),
        kind: getLocalizedNodeKind(getNodeKind(node), t),
        depth,
      })

      for (const childId of node.data.nodes ?? []) {
        walk(childId, depth + 1)
      }
    }

    walk("ROOT", 0)

    return summaries
  }, [nodes, t])
  return { selectedNodeId, canvasNodeSummaries }
}
