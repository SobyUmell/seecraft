"use client"

import { useEditor } from "@craftjs/core"
import {
  type ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react"
import {
  Command,
  CommandGroup,
  CommandItem,
  CommandList,
} from "@workspace/ui/components/command"
import { useTranslations } from "@/src/shared/i18n/i18n-provider"
import { getLocalizedNodeLabel } from "@/src/shared/i18n/translations"
import { Icons } from "@workspace/ui/icons"
import { cloneNodeTree, getNodeLabel } from "./editor-node-utils"
import {
  EditorNodeCommandProvider,
  type NodeCommandRequest,
} from "./editor-node-command-context"

type EditorNodeCommandScopeProps = {
  children: ReactNode
}

type EditorNodeCommandMenuProps = {
  request: NodeCommandRequest | null
  onClose: () => void
}

const menuWidth = 224
const menuHeight = 112
const menuPadding = 8

function clampMenuPosition({ nodeId, x, y }: NodeCommandRequest) {
  if (typeof window === "undefined") {
    return { nodeId, x, y }
  }

  return {
    nodeId,
    x: Math.min(x, Math.max(menuPadding, window.innerWidth - menuWidth)),
    y: Math.min(y, Math.max(menuPadding, window.innerHeight - menuHeight)),
  }
}

function EditorNodeCommandMenu({
  request,
  onClose,
}: EditorNodeCommandMenuProps) {
  const t = useTranslations()
  const menuRef = useRef<HTMLDivElement | null>(null)
  const { actions, query } = useEditor()

  useEffect(() => {
    if (!request) {
      return
    }

    function handlePointerDown(event: PointerEvent) {
      const target = event.target

      if (target instanceof window.Node && menuRef.current?.contains(target)) {
        return
      }

      onClose()
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose()
      }
    }

    window.addEventListener("pointerdown", handlePointerDown)
    window.addEventListener("keydown", handleKeyDown)

    return () => {
      window.removeEventListener("pointerdown", handlePointerDown)
      window.removeEventListener("keydown", handleKeyDown)
    }
  }, [onClose, request])

  if (!request || request.nodeId === "ROOT") {
    return null
  }

  const nodeId = request.nodeId
  const nodes = query.getNodes()
  const node = nodes[nodeId]

  if (!node) {
    return null
  }

  const nodeLabel = getLocalizedNodeLabel(getNodeLabel(node), t)

  function duplicateNode() {
    const parentId = nodes[nodeId]?.data.parent

    if (!parentId) {
      onClose()
      return
    }

    const siblingIds = nodes[parentId]?.data.nodes ?? []
    const currentIndex = siblingIds.indexOf(nodeId)
    const clonedTree = cloneNodeTree(query.node(nodeId).toNodeTree())

    actions.addNodeTree(clonedTree, parentId, currentIndex + 1)
    actions.selectNode(clonedTree.rootNodeId)
    onClose()
  }

  function deleteNode() {
    actions.delete(nodeId)
    onClose()
  }

  return (
    <div
      ref={menuRef}
      className="fixed z-50 w-56 rounded-xl border border-border/70 bg-popover shadow-xl"
      style={{ left: request.x, top: request.y }}
    >
      <Command aria-label={t.nodeActions(nodeLabel)}>
        <CommandList>
          <CommandGroup heading={nodeLabel}>
            <CommandItem value="duplicate" onSelect={duplicateNode}>
              <Icons.copy className="size-4" />
              {t.nodeDuplicate}
            </CommandItem>
            <CommandItem
              value="delete"
              className="text-destructive data-selected:text-destructive"
              onSelect={deleteNode}
            >
              <Icons.trash2 className="size-4" />
              {t.delete}
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </Command>
    </div>
  )
}

export function EditorNodeCommandScope({
  children,
}: EditorNodeCommandScopeProps) {
  const { actions } = useEditor()
  const [request, setRequest] = useState<NodeCommandRequest | null>(null)

  const openNodeCommand = useCallback(
    (nextRequest: NodeCommandRequest) => {
      if (nextRequest.nodeId === "ROOT") {
        return
      }

      actions.selectNode(nextRequest.nodeId)
      setRequest(clampMenuPosition(nextRequest))
    },
    [actions]
  )
  const closeNodeCommand = useCallback(() => setRequest(null), [])
  const contextValue = useMemo(() => ({ openNodeCommand }), [openNodeCommand])

  return (
    <EditorNodeCommandProvider value={contextValue}>
      {children}
      <EditorNodeCommandMenu request={request} onClose={closeNodeCommand} />
    </EditorNodeCommandProvider>
  )
}
