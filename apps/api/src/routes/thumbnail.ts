// Return only the leading visual nodes, in paint order. Skip editor state,
// events and custom metadata. Support both legacy trees and v2 documents.
function record(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value)
}
export function thumbnail(content: unknown) {
  if (!record(content)) return null
  const tree = content.version === 2 ? content.page : content
  if (!record(tree)) return null
  const nodes = new Map<string, unknown>()
  function visit(id: string): boolean {
    if (
      nodes.size >= 40 ||
      nodes.has(id) ||
      !record(tree) ||
      !Object.hasOwn(tree, id)
    )
      return false
    const node = tree[id]
    if (!record(node)) return false
    const props = record(node.props) ? { ...node.props } : {}
    delete props.responsive
    const children: string[] = []
    nodes.set(id, { type: node.type, props, nodes: children })
    if (Array.isArray(node.nodes)) {
      for (const child of node.nodes) {
        if (nodes.size >= 40) break
        if (typeof child === "string" && visit(child)) children.push(child)
      }
    }
    return true
  }
  return visit("ROOT") ? Object.fromEntries(nodes) : null
}
