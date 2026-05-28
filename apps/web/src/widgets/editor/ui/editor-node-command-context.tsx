"use client"

import { createContext, useContext } from "react"

export type NodeCommandRequest = {
  nodeId: string
  x: number
  y: number
}

type EditorNodeCommandContextValue = {
  openNodeCommand: (request: NodeCommandRequest) => void
}

const EditorNodeCommandContext =
  createContext<EditorNodeCommandContextValue | null>(null)

export const EditorNodeCommandProvider = EditorNodeCommandContext.Provider

export function useEditorNodeCommand() {
  return useContext(EditorNodeCommandContext)
}
