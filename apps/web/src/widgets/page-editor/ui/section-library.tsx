"use client"

import { useEditor } from "@craftjs/core"
import { toast } from "sonner"
import {
  instantiateSection,
  snapshot,
  type EditorProjectContent,
} from "@/entities/project"
import { LibraryGrid } from "@/features/templates"
import { useTranslations } from "@/shared/i18n"
import { useEditorContent } from "../model/use-editor-content"

export function SectionLibrary() {
  const t = useTranslations()
  const { serializeContent, setLogicEvents } = useEditorContent()
  const { query, actions, selected } = useEditor((state) => ({
    selected: Array.from(state.events.selected)[0],
  }))
  return (
    <LibraryGrid
      kind="section"
      canCaptureSection={!!selected && selected !== "ROOT"}
      capture={(kind) => {
        const current = serializeContent()
        return {
          kind,
          title: "",
          content:
            kind === "section" && selected
              ? snapshot(current, selected)
              : current,
        }
      }}
      onChoose={(item) => {
        try {
          const { page, rootId, events } = instantiateSection(
            item.content as EditorProjectContent
          )
          const nodes = Object.fromEntries(
            Object.entries(page).map(([id, node]) => [
              id,
              query
                .parseSerializedNode(
                  node as Parameters<typeof query.parseSerializedNode>[0]
                )
                .toNode((n) => {
                  n.id = id
                }),
            ])
          )
          actions.addNodeTree({ rootNodeId: rootId, nodes }, "ROOT")
          actions.selectNode(rootId)
          setLogicEvents((current) => [...current, ...events])
          toast.success(t.sectionAdded)
        } catch {
          toast.error(t.templateError)
        }
      }}
    />
  )
}
