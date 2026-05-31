import type { Node, NodeId, NodeTree } from "@craftjs/core"

function clonePlainValue<T>(value: T): T {
  try {
    return JSON.parse(JSON.stringify(value)) as T
  } catch {
    return value
  }
}

export function getResolvedNodeName(type: unknown) {
  if (!type) {
    return undefined
  }

  if (typeof type === "string") {
    return type
  }

  if (typeof type === "object" && "resolvedName" in type) {
    return typeof type.resolvedName === "string" ? type.resolvedName : undefined
  }

  if (typeof type === "function" && type.name) {
    return type.name
  }

  return undefined
}

export function getNodeLabel(node: Pick<Node, "data"> | undefined) {
  if (!node) {
    return "Element"
  }

  return (
    node.data.displayName || getResolvedNodeName(node.data.type) || "Element"
  )
}

export function getNodeKind(node: Pick<Node, "data"> | undefined) {
  const resolvedName = getResolvedNodeName(node?.data.type)

  if (!resolvedName) {
    return "element"
  }

  if (resolvedName === "TextBlock") {
    return "text"
  }

  if (resolvedName === "ButtonBlock") {
    return "button"
  }

  if (resolvedName === "InputBlock") {
    return "input"
  }

  if (resolvedName === "FormBlock") {
    return "form"
  }

  if (resolvedName === "Canvas" || resolvedName === "div") {
    return "canvas"
  }

  return resolvedName.toLowerCase()
}

export function cloneNodeTree(tree: NodeTree): NodeTree {
  const idMap = new Map<NodeId, NodeId>()

  for (const nodeId of Object.keys(tree.nodes)) {
    idMap.set(nodeId, `${nodeId}-${Math.random().toString(36).slice(2, 9)}`)
  }

  const clonedNodes = Object.fromEntries(
    Object.entries(tree.nodes).map(([oldId, node]) => {
      const newId = idMap.get(oldId) ?? oldId
      const linkedNodes = Object.fromEntries(
        Object.entries(node.data.linkedNodes ?? {}).map(([key, value]) => [
          key,
          idMap.get(value) ?? value,
        ])
      )

      const clonedNode: Node = {
        ...node,
        id: newId,
        dom: null,
        events: { ...node.events },
        info: { ...node.info },
        related: { ...node.related },
        data: {
          ...node.data,
          parent: node.data.parent
            ? (idMap.get(node.data.parent) ?? node.data.parent)
            : null,
          nodes: node.data.nodes.map(
            (childId) => idMap.get(childId) ?? childId
          ),
          linkedNodes,
          props: clonePlainValue(node.data.props),
          custom: clonePlainValue(node.data.custom),
        },
      }

      return [newId, clonedNode]
    })
  )

  return {
    rootNodeId: idMap.get(tree.rootNodeId) ?? tree.rootNodeId,
    nodes: clonedNodes,
  }
}
