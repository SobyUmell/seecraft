"use client"

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react"
import type { ToolboxEditor } from "./use-toolbox-editor"

export const pageToolboxEditorId = "page"

export function getPopupToolboxEditorId(popupId: string) {
  return `popup:${popupId}`
}

export type RegisteredToolboxEditor = ToolboxEditor & {
  id: string
  label: string
  viewport: string
}

function stringifyProps(value: Record<string, unknown> | undefined) {
  if (!value) {
    return ""
  }

  try {
    return JSON.stringify(value)
  } catch {
    return String(value)
  }
}

function areRegisteredEditorsEqual(
  currentEditor: RegisteredToolboxEditor | undefined,
  nextEditor: RegisteredToolboxEditor
) {
  if (!currentEditor) {
    return false
  }

  return (
    currentEditor.id === nextEditor.id &&
    currentEditor.label === nextEditor.label &&
    currentEditor.viewport === nextEditor.viewport &&
    currentEditor.selectedNodeId === nextEditor.selectedNodeId &&
    currentEditor.selectedType === nextEditor.selectedType &&
    currentEditor.totalNodes === nextEditor.totalNodes &&
    currentEditor.sectionCount === nextEditor.sectionCount &&
    stringifyProps(currentEditor.selectedProps) ===
      stringifyProps(nextEditor.selectedProps)
  )
}

type ToolboxEditorContextValue = {
  activeEditor: RegisteredToolboxEditor | null
  activeEditorId: string
  setActiveEditorId: (editorId: string) => void
  registerEditor: (editor: RegisteredToolboxEditor) => void
  unregisterEditor: (editorId: string) => void
}

const ToolboxEditorContext = createContext<ToolboxEditorContextValue | null>(
  null
)

export function ToolboxEditorProvider({ children }: { children: ReactNode }) {
  const [activeEditorId, setActiveEditorId] = useState(pageToolboxEditorId)
  const [editors, setEditors] = useState<
    Record<string, RegisteredToolboxEditor>
  >({})

  const registerEditor = useCallback((editor: RegisteredToolboxEditor) => {
    setEditors((currentEditors) => {
      if (areRegisteredEditorsEqual(currentEditors[editor.id], editor)) {
        return currentEditors
      }

      return { ...currentEditors, [editor.id]: editor }
    })
  }, [])

  const unregisterEditor = useCallback((editorId: string) => {
    setEditors((currentEditors) => {
      if (!currentEditors[editorId]) {
        return currentEditors
      }

      const nextEditors = { ...currentEditors }
      delete nextEditors[editorId]
      return nextEditors
    })
  }, [])

  const activeEditor =
    editors[activeEditorId] ?? editors[pageToolboxEditorId] ?? null
  const contextValue = useMemo(
    () => ({
      activeEditor,
      activeEditorId,
      setActiveEditorId,
      registerEditor,
      unregisterEditor,
    }),
    [activeEditor, activeEditorId, registerEditor, unregisterEditor]
  )

  return (
    <ToolboxEditorContext.Provider value={contextValue}>
      {children}
    </ToolboxEditorContext.Provider>
  )
}

export function useToolboxEditorContext() {
  const context = useContext(ToolboxEditorContext)

  if (!context) {
    throw new Error(
      "useToolboxEditorContext must be used within ToolboxEditorProvider"
    )
  }

  return context
}

export function useRegisterToolboxEditor(editor: RegisteredToolboxEditor) {
  const { registerEditor, unregisterEditor } = useToolboxEditorContext()

  useEffect(() => {
    registerEditor(editor)
  }, [editor, registerEditor])

  useEffect(() => {
    return () => unregisterEditor(editor.id)
  }, [editor.id, unregisterEditor])
}
