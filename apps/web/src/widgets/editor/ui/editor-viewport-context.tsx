"use client"

import { createContext, useContext } from "react"
import type { EditorViewport } from "./editor-responsive"

const EditorViewportContext = createContext<EditorViewport>("desktop")

export function EditorViewportProvider({
  viewport,
  children,
}: {
  viewport: EditorViewport
  children: React.ReactNode
}) {
  return (
    <EditorViewportContext.Provider value={viewport}>
      {children}
    </EditorViewportContext.Provider>
  )
}

export function useEditorViewport() {
  return useContext(EditorViewportContext)
}
