"use client"

import { useMemo } from "react"
import {
  useRegisterToolboxEditor,
  type RegisteredToolboxEditor,
} from "../model/toolbox-editor-context"
import { useToolboxEditor } from "../model/use-toolbox-editor"
import type { CraftEditorState } from "../model/craft-editor-state"
import type { EditorViewport } from "./editor-responsive"

type ToolboxEditorRegistrationProps = {
  editorId: string
  label: string
  viewport: EditorViewport
  craftEditorState: CraftEditorState
}

export function ToolboxEditorRegistration({
  editorId,
  label,
  viewport,
  craftEditorState,
}: ToolboxEditorRegistrationProps) {
  const editor = useToolboxEditor({ viewport, craftEditorState })
  const registeredEditor = useMemo<RegisteredToolboxEditor>(
    () => ({
      ...editor,
      id: editorId,
      label,
      viewport,
    }),
    [editor, editorId, label, viewport]
  )

  useRegisterToolboxEditor(registeredEditor)

  return null
}
