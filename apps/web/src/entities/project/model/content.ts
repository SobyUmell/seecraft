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

export function getSerializedNodeName(type: SerializedNodeType | undefined) {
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

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value)
}

function normalizePosition(
  position: unknown,
  fallback: FlowPosition
): FlowPosition {
  if (!isRecord(position)) {
    return fallback
  }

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

  const normalized = cloneJson(content) as unknown
  if (!isRecord(normalized) || !isRecord(normalized.ROOT)) {
    return null
  }

  const nodes = Object.values(normalized)
  if (!nodes.every(isRecord)) {
    return null
  }

  const tree = normalized as SerializedTree

  for (const node of Object.values(tree)) {
    const resolvedName = getSerializedNodeName(node.type)

    // Craft.js maps the resolved name "Canvas" to its own built-in component on
    // deserialize, so our canvas block is stored as "CanvasBlock" instead.
    if (resolvedName === "Canvas") {
      setResolvedName(node, "CanvasBlock")
    }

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
      resolvedName === "CanvasBlock" ||
      resolvedName === "Form" ||
      resolvedName === "FormBlock"
    ) {
      node.isCanvas = true
    }
  }

  const root = tree.ROOT
  if (!root) {
    return null
  }

  const rootName = getSerializedNodeName(root?.type)

  if (rootName === "div") {
    root.type = { resolvedName: "CanvasBlock" }
    root.displayName = "Canvas"
  }

  if (!getSerializedNodeName(root?.type)) {
    return null
  }

  migrateRootCanvasPadding(root)

  const knownIds = new Set(Object.keys(tree))
  for (const node of Object.values(tree)) {
    if (Array.isArray(node.nodes)) {
      node.nodes = node.nodes.filter(
        (id): id is string => typeof id === "string" && knownIds.has(id)
      )
    }
  }

  return tree
}

export function createDefaultPageContent() {
  return normalizeSerializedContent({
    ROOT: {
      type: { resolvedName: "CanvasBlock" },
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
  return (
    normalizeExistingEditorProjectContent(content) ?? {
      version: 2,
      page: createDefaultPageContent(),
      logic: { events: [] },
    }
  )
}

function normalizeLogicEvents(rawEvents: unknown): LogicEvent[] {
  const events = Array.isArray(rawEvents) ? rawEvents : []

  return events
    .filter(
      (
        event
      ): event is Record<string, unknown> & {
        id: string
        sourceNodeId: string
      } =>
        isRecord(event) &&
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
}

export function normalizeExistingEditorProjectContent(
  content: Record<string, unknown> | null | undefined
): EditorProjectContent | null {
  if (!isRecord(content)) {
    return null
  }

  const maybeProject = content as
    | Partial<EditorProjectContent>
    | null
    | undefined
  const hasProjectEnvelope =
    maybeProject?.version === 2 && isRecord(maybeProject.page)
  const normalizedPage = normalizeSerializedContent(
    hasProjectEnvelope
      ? (maybeProject.page as Record<string, unknown>)
      : content
  )

  if (!normalizedPage) {
    return null
  }

  const rawEvents = hasProjectEnvelope ? maybeProject?.logic?.events : []

  return {
    version: 2,
    page: normalizedPage,
    logic: { events: normalizeLogicEvents(rawEvents) },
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
