export const editorViewports = ["desktop", "tablet", "mobile"] as const

export type EditorViewport = (typeof editorViewports)[number]

export const defaultEditorCanvasWidth = 1180

const viewportPresetWidths: Record<EditorViewport, number> = {
  desktop: defaultEditorCanvasWidth,
  tablet: 768,
  mobile: 390,
}

export function getViewportPresetWidth(viewport: EditorViewport) {
  return viewportPresetWidths[viewport]
}

export function resolveViewportFromWidth(width: number): EditorViewport {
  if (width < 640) {
    return "mobile"
  }

  if (width < 1024) {
    return "tablet"
  }

  return "desktop"
}
