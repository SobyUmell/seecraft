import type { EditorProjectContent, SerializedTree } from "./editor-content"

export const defaultPageContent: SerializedTree = {
  ROOT: {
    type: { resolvedName: "div" },
    isCanvas: true,
    props: {
      className:
        "min-h-[480px] rounded-xl border border-dashed border-border bg-card shadow-inner",
      padding: 32,
    },
    displayName: "div",
    custom: {},
    hidden: false,
    nodes: ["node-text-1", "node-button-1"],
    linkedNodes: {},
  },
  "node-text-1": {
    type: { resolvedName: "TextBlock" },
    isCanvas: false,
    props: {
      text: "Start editing your landing page",
      fontSize: 32,
      color: "var(--foreground)",
    },
    displayName: "Text",
    custom: {},
    hidden: false,
    parent: "ROOT",
    nodes: [],
    linkedNodes: {},
  },
  "node-button-1": {
    type: { resolvedName: "ButtonBlock" },
    isCanvas: false,
    props: {
      text: "Call to action",
      variant: "default",
    },
    displayName: "Button",
    custom: {},
    hidden: false,
    parent: "ROOT",
    nodes: [],
    linkedNodes: {},
  },
}

export const defaultEditorContent: EditorProjectContent = {
  version: 2,
  page: defaultPageContent,
  logic: {
    events: [],
  },
}
