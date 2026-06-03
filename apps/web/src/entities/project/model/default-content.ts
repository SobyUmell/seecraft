import {
  createDefaultPageContent,
  type EditorProjectContent,
  type SerializedTree,
} from "./editor-content"

export const defaultPageContent: SerializedTree = createDefaultPageContent()

export const defaultEditorContent: EditorProjectContent = {
  version: 2,
  page: defaultPageContent,
  logic: {
    events: [],
  },
}
