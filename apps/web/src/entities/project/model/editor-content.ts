export type SerializedNodeType = string | { resolvedName?: string }

export type SerializedNode = {
  type?: SerializedNodeType
  displayName?: string
  isCanvas?: boolean
  props?: Record<string, unknown>
  custom?: Record<string, unknown>
  hidden?: boolean
  parent?: string
  nodes?: string[]
  linkedNodes?: Record<string, string>
}

export type SerializedTree = Record<string, SerializedNode>

export type FlowPosition = {
  x: number
  y: number
}

export type LogicEventType = "click"
export type LogicActionType = "showPopup"

export type LogicEvent = {
  id: string
  sourceNodeId: string
  eventType: LogicEventType
  actionType: LogicActionType
  popupId?: string
  position: FlowPosition
}

export type PopupFrame = {
  width: number
  overlayColor: string
  panelBackground: string
  borderRadius: number
  padding: number
}

export type PopupDefinition = {
  id: string
  name: string
  content: SerializedTree
  flowPosition: FlowPosition
  frame: PopupFrame
}

export type LogicGraph = {
  events: LogicEvent[]
}

export type EditorProjectContent = {
  version: 2
  page: SerializedTree
  logic: LogicGraph
  popups: PopupDefinition[]
}

const defaultPopupFrame: PopupFrame = {
  width: 520,
  overlayColor: "rgba(15, 23, 42, 0.55)",
  panelBackground: "var(--background)",
  borderRadius: 28,
  padding: 24,
}

function getResolvedName(type: SerializedNodeType | undefined) {
  if (!type) {
    return undefined
  }

  if (typeof type === "string") {
    return type
  }

  return type.resolvedName
}

function setResolvedName(node: SerializedNode, resolvedName: string) {
  if (typeof node.type === "string") {
    node.type = resolvedName
    return
  }

  node.type = { resolvedName }
}

function cloneJson<T>(value: T): T | null {
  try {
    return JSON.parse(JSON.stringify(value)) as T
  } catch {
    return null
  }
}

function normalizePosition(
  position: Partial<FlowPosition> | undefined,
  fallback: FlowPosition
): FlowPosition {
  return {
    x:
      typeof position?.x === "number" && Number.isFinite(position.x)
        ? position.x
        : fallback.x,
    y:
      typeof position?.y === "number" && Number.isFinite(position.y)
        ? position.y
        : fallback.y,
  }
}

export function normalizeSerializedContent(
  content: Record<string, unknown> | null | undefined
) {
  if (!content) {
    return null
  }

  const normalized = cloneJson(content) as SerializedTree | null
  if (!normalized || !("ROOT" in normalized)) {
    return null
  }

  for (const node of Object.values(normalized)) {
    const resolvedName = getResolvedName(node.type)

    if (resolvedName === "Text") {
      setResolvedName(node, "TextBlock")
    }

    if (resolvedName === "Button") {
      setResolvedName(node, "ButtonBlock")
    }

    if (resolvedName === "Input") {
      setResolvedName(node, "InputBlock")
    }

    if (resolvedName === "Canvas") {
      node.isCanvas = true
    }
  }

  const root = normalized.ROOT
  const rootName = getResolvedName(root?.type)

  if (rootName === "Canvas") {
    root.type = "div"
    root.displayName = "div"
  }

  if (!getResolvedName(root?.type)) {
    return null
  }

  const knownIds = new Set(Object.keys(normalized))
  for (const node of Object.values(normalized)) {
    if (Array.isArray(node.nodes)) {
      node.nodes = node.nodes.filter((id) => knownIds.has(id))
    }
  }

  return normalized
}

export function createDefaultPageContent() {
  return normalizeSerializedContent({
    ROOT: {
      type: { resolvedName: "div" },
      isCanvas: true,
      props: {
        className:
          "min-h-[480px] rounded-xl border border-dashed border-border bg-card p-8 shadow-inner",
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
  }) as SerializedTree
}

export function createDefaultPopupContent(title = "Popup") {
  return normalizeSerializedContent({
    ROOT: {
      type: { resolvedName: "div" },
      isCanvas: true,
      props: {
        className:
          "min-h-[220px] rounded-2xl border border-border bg-background p-6",
      },
      displayName: "div",
      custom: {},
      hidden: false,
      nodes: ["popup-title", "popup-copy"],
      linkedNodes: {},
    },
    "popup-title": {
      type: { resolvedName: "TextBlock" },
      isCanvas: false,
      props: {
        text: title,
        fontSize: 28,
        color: "var(--foreground)",
        fontWeight: "700",
      },
      displayName: "Text",
      custom: {},
      hidden: false,
      parent: "ROOT",
      nodes: [],
      linkedNodes: {},
    },
    "popup-copy": {
      type: { resolvedName: "TextBlock" },
      isCanvas: false,
      props: {
        text: "Customize this popup canvas, then bind it to a click event.",
        fontSize: 16,
        color: "var(--muted-foreground)",
      },
      displayName: "Text",
      custom: {},
      hidden: false,
      parent: "ROOT",
      nodes: [],
      linkedNodes: {},
    },
  }) as SerializedTree
}

export function createPopupDefinition(index: number): PopupDefinition {
  const id = `popup-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
  const name = `Popup ${index}`

  return {
    id,
    name,
    content: createDefaultPopupContent(name),
    flowPosition: { x: 480, y: 120 + index * 110 },
    frame: { ...defaultPopupFrame },
  }
}

export function normalizeEditorProjectContent(
  content: Record<string, unknown> | null | undefined
): EditorProjectContent {
  const maybeProject = content as
    | Partial<EditorProjectContent>
    | null
    | undefined
  const normalizedPage = normalizeSerializedContent(
    maybeProject?.version === 2 && maybeProject.page
      ? (maybeProject.page as Record<string, unknown>)
      : content
  )

  const page = normalizedPage ?? createDefaultPageContent()
  const rawEvents =
    maybeProject?.version === 2 && Array.isArray(maybeProject.logic?.events)
      ? maybeProject.logic.events
      : []
  const rawPopups =
    maybeProject?.version === 2 && Array.isArray(maybeProject.popups)
      ? maybeProject.popups
      : []

  const events = rawEvents
    .filter(
      (event): event is LogicEvent =>
        Boolean(event) &&
        typeof event.id === "string" &&
        typeof event.sourceNodeId === "string"
    )
    .map((event, index) => ({
      id: event.id,
      sourceNodeId: event.sourceNodeId,
      eventType: "click" as const,
      actionType: "showPopup" as const,
      popupId: typeof event.popupId === "string" ? event.popupId : undefined,
      position: normalizePosition(event.position, {
        x: 360,
        y: 100 + index * 120,
      }),
    }))

  const popups = rawPopups
    .filter(
      (popup): popup is PopupDefinition =>
        Boolean(popup) &&
        typeof popup.id === "string" &&
        typeof popup.name === "string"
    )
    .map((popup, index) => ({
      id: popup.id,
      name: popup.name,
      content:
        normalizeSerializedContent(popup.content as Record<string, unknown>) ??
        createDefaultPopupContent(popup.name),
      flowPosition: normalizePosition(popup.flowPosition, {
        x: 480,
        y: 120 + index * 110,
      }),
      frame: {
        ...defaultPopupFrame,
        ...(popup.frame && typeof popup.frame === "object" ? popup.frame : {}),
      },
    }))

  return {
    version: 2,
    page,
    logic: { events },
    popups,
  }
}

export function createEditorProjectContent(
  page: SerializedTree,
  logic: LogicGraph,
  popups: PopupDefinition[]
): EditorProjectContent {
  return {
    version: 2,
    page,
    logic: {
      events: logic.events.map((event) => ({ ...event })),
    },
    popups: popups.map((popup) => ({
      ...popup,
      frame: { ...popup.frame },
      flowPosition: { ...popup.flowPosition },
    })),
  }
}
