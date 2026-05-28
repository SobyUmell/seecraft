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
}

type ToolboxEditorContextValue = {
  activeEditor: RegisteredToolboxEditor | null
  activeEditorId: string
  setActiveEditorId: (editorId: string) => void
  registerEditor: (editor: RegisteredToolboxEditor) => () => void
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
      if (currentEditors[editor.id] === editor) {
        return currentEditors
      }

      return { ...currentEditors, [editor.id]: editor }
    })

    return () => {
      setEditors((currentEditors) => {
        if (currentEditors[editor.id] !== editor) {
          return currentEditors
        }

        const nextEditors = { ...currentEditors }
        delete nextEditors[editor.id]
        return nextEditors
      })
    }
  }, [])

  const activeEditor =
    editors[activeEditorId] ?? editors[pageToolboxEditorId] ?? null
  const contextValue = useMemo(
    () => ({
      activeEditor,
      activeEditorId,
      setActiveEditorId,
      registerEditor,
    }),
    [activeEditor, activeEditorId, registerEditor]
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
  const { registerEditor } = useToolboxEditorContext()

  useEffect(() => registerEditor(editor), [editor, registerEditor])
}
