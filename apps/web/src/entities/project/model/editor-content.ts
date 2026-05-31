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

export type LogicEvent = {
  id: string
  sourceNodeId: string
  eventType: LogicEventType
  position: FlowPosition
}

export type LogicGraph = {
  events: LogicEvent[]
}

export type EditorProjectContent = {
  version: 2
  page: SerializedTree
  logic: LogicGraph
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

function migrateRootCanvasPadding(root: SerializedNode | undefined) {
  if (!root?.props) {
    return
  }

  const className = root.props.className
  if (
    typeof className !== "string" ||
    !className.split(/\s+/).includes("p-8")
  ) {
    return
  }

  if (root.props.padding === undefined) {
    root.props.padding = 32
  }

  root.props.className = className
    .split(/\s+/)
    .filter((classPart) => classPart !== "p-8")
    .join(" ")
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

    if (resolvedName === "Form") {
      setResolvedName(node, "FormBlock")
    }

    if (
      resolvedName === "Canvas" ||
      resolvedName === "Form" ||
      resolvedName === "FormBlock"
    ) {
      node.isCanvas = true
    }
  }

  const root = normalized.ROOT
  const rootName = getResolvedName(root?.type)

  if (rootName === "div") {
    root.type = { resolvedName: "Canvas" }
    root.displayName = "Canvas"
  }

  if (!getResolvedName(root?.type)) {
    return null
  }

  migrateRootCanvasPadding(root)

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
      type: { resolvedName: "Canvas" },
      isCanvas: true,
      props: {
        className:
          "min-h-[480px] border border-dashed border-border bg-card shadow-inner",
        padding: 32,
      },
      displayName: "Canvas",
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
      position: normalizePosition(event.position, {
        x: 360,
        y: 100 + index * 120,
      }),
    }))

  return {
    version: 2,
    page,
    logic: { events },
  }
}

export function createEditorProjectContent(
  page: SerializedTree,
  logic: LogicGraph
): EditorProjectContent {
  return {
    version: 2,
    page,
    logic: {
      events: logic.events.map((event) => ({ ...event })),
    },
  }
}
