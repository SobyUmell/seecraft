"use client"

import { useEditor } from "@craftjs/core"
import { useEffect } from "react"
import {
  pageToolboxEditorId,
  useToolboxEditorContext,
} from "./toolbox-editor-context"

function isTypingTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) {
    return false
  }

  const tagName = target.tagName
  return (
    target.isContentEditable ||
    tagName === "INPUT" ||
    tagName === "TEXTAREA" ||
    tagName === "SELECT"
  )
}

export function useEditorKeyboard(
  selectedNodeId: string | undefined,
  handleSave: () => void
) {
  const { actions } = useEditor()
  const { activeEditorId } = useToolboxEditorContext()
  const historyActions = actions.history
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      const isMetaKey = event.metaKey || event.ctrlKey

      if (isMetaKey && event.key.toLowerCase() === "s") {
        event.preventDefault()

        handleSave()

        return
      }

      if (isTypingTarget(event.target)) {
        return
      }

      if (isMetaKey && event.key.toLowerCase() === "z") {
        event.preventDefault()

        if (event.shiftKey) {
          historyActions.redo?.()
          return
        }

        historyActions.undo?.()
        return
      }

      if (
        (event.key === "Delete" || event.key === "Backspace") &&
        activeEditorId === pageToolboxEditorId &&
        selectedNodeId &&
        selectedNodeId !== "ROOT"
      ) {
        event.preventDefault()
        actions.delete(selectedNodeId)
        return
      }

      if (event.key === "Escape") {
        event.preventDefault()
        actions.selectNode()
      }
    }

    window.addEventListener("keydown", handleKeyDown)

    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [actions, activeEditorId, handleSave, historyActions, selectedNodeId])
}
