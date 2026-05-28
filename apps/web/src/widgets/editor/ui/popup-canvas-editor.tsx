"use client"

import { Element, Frame, useEditor } from "@craftjs/core"
import { useEffect, useMemo, useRef } from "react"
import type {
  PopupDefinition,
  SerializedTree,
} from "@/src/entities/project/model/editor-content"
import { normalizeSerializedContent } from "@/src/entities/project/model/editor-content"
import { TextBlock } from "./craft-nodes"

export function PopupCanvasStage({
  popup,
  onContentChange,
}: {
  popup: PopupDefinition
  onContentChange: (content: SerializedTree) => void
}) {
  const { actions, query, nodes } = useEditor((state) => ({
    nodes: state.nodes,
  }))
  const lastLoadedContentKeyRef = useRef<string | null>(null)
  const lastEmittedContentRef = useRef<string | null>(null)
  const hasLoadedRef = useRef(false)
  const onContentChangeRef = useRef(onContentChange)
  const serializedContent = useMemo(() => {
    const normalized = normalizeSerializedContent(popup.content)
    return JSON.stringify(normalized ?? popup.content)
  }, [popup.content])

  useEffect(() => {
    onContentChangeRef.current = onContentChange
  }, [onContentChange])

  useEffect(() => {
    const nextLoadedContentKey = `${popup.id}:${serializedContent}`
    if (lastLoadedContentKeyRef.current === nextLoadedContentKey) {
      return
    }

    try {
      lastLoadedContentKeyRef.current = nextLoadedContentKey
      hasLoadedRef.current = false
      actions.deserialize(serializedContent)
      lastEmittedContentRef.current = serializedContent
      hasLoadedRef.current = true
    } catch {
      lastLoadedContentKeyRef.current = null
      hasLoadedRef.current = true
    }
  }, [actions, popup.id, serializedContent])

  useEffect(() => {
    if (!hasLoadedRef.current) {
      return
    }

    const nextContent = query.serialize()
    if (lastEmittedContentRef.current === nextContent) {
      return
    }

    lastEmittedContentRef.current = nextContent
    onContentChangeRef.current(JSON.parse(nextContent) as SerializedTree)
  }, [nodes, query])

  return (
    <div className="overflow-auto rounded-[28px] border border-border/70 bg-muted/30 p-4">
      <div
        className="mx-auto max-w-full border border-border shadow-2xl"
        style={{
          width: popup.frame.width,
          background: popup.frame.panelBackground,
          borderRadius: popup.frame.borderRadius,
          padding: popup.frame.padding,
        }}
      >
        <Frame>
          <Element
            is="div"
            canvas
            className="min-h-[220px] rounded-2xl border border-border bg-background p-6"
          >
            <TextBlock
              text="Popup"
              fontSize={28}
              color="var(--foreground)"
              fontWeight="700"
            />
            <TextBlock
              text="Customize this popup canvas."
              fontSize={16}
              color="var(--muted-foreground)"
            />
          </Element>
        </Frame>
      </div>
    </div>
  )
}
