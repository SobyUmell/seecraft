"use client"

import { useEditor } from "@craftjs/core"
import {
  startTransition,
  useCallback,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react"
import {
  createEditorProjectContent,
  type EditorProjectContent,
  type LogicEvent,
  type SerializedTree,
} from "@/entities/project"
import {
  pageToolboxEditorId,
  useToolboxEditorContext,
} from "./toolbox-editor-context"

export function useEditorContent(
  projectId: string,
  initialContent: EditorProjectContent
) {
  const { actions, query } = useEditor()
  const { setActiveEditorId } = useToolboxEditorContext()
  const lastLoadedContentKeyRef = useRef<string | null>(null)
  const [logicEvents, setLogicEvents] = useState<LogicEvent[]>([])
  const serializedInitialContent = useMemo(
    () => JSON.stringify(initialContent.page),
    [initialContent.page]
  )
  const serializedInitialProjectContent = useMemo(
    () => JSON.stringify(initialContent),
    [initialContent]
  )
  useLayoutEffect(() => {
    if (!projectId || !serializedInitialContent) {
      return
    }

    const nextLoadedContentKey = `${projectId}:${serializedInitialProjectContent}`
    if (lastLoadedContentKeyRef.current === nextLoadedContentKey) {
      return
    }

    try {
      lastLoadedContentKeyRef.current = nextLoadedContentKey
      actions.deserialize(serializedInitialContent)
      startTransition(() => {
        setLogicEvents(initialContent.logic.events)
        setActiveEditorId(pageToolboxEditorId)
      })
    } catch (error) {
      console.error("Failed to load project content into the editor", error)
      lastLoadedContentKeyRef.current = null
      return
    }
  }, [
    actions,
    initialContent.logic.events,
    projectId,
    serializedInitialContent,
    serializedInitialProjectContent,
    setActiveEditorId,
  ])

  const serializeContent = useCallback(() => {
    const page = JSON.parse(query.serialize()) as SerializedTree
    const pageNodeIds = new Set(Object.keys(page))
    const events = logicEvents.filter((event) =>
      pageNodeIds.has(event.sourceNodeId)
    )

    return createEditorProjectContent(page, { events })
  }, [logicEvents, query])

  return { logicEvents, setLogicEvents, serializeContent }
}
