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
import {
  BlockMenuProvider,
  isLibraryKind,
  libraryBlocks,
  getLocalizedNodeLabel,
  getNodeLabel,
  type BlockMenuRequest,
} from "@/entities/block"
import { usePlan } from "@/entities/subscription"
import { useTranslations } from "@/shared/i18n"
import { Icons } from "@workspace/ui/icons"
import { cloneNodeTree } from "../lib/clone-node-tree"

type BlockActionsScopeProps = {
  children: ReactNode
}

type BlockActionsMenuProps = {
  request: BlockMenuRequest | null
  onClose: () => void
}

const menuWidth = 224
const menuHeight = 112
const menuPadding = 8

function clampMenuPosition({ nodeId, x, y }: BlockMenuRequest) {
  if (typeof window === "undefined") {
    return { nodeId, x, y }
  }

  return {
    nodeId,
    x: Math.min(x, Math.max(menuPadding, window.innerWidth - menuWidth)),
    y: Math.min(y, Math.max(menuPadding, window.innerHeight - menuHeight)),
  }
}

function BlockActionsMenu({ request, onClose }: BlockActionsMenuProps) {
  const t = useTranslations()
  const { pro, show } = usePlan()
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

    if (
      !pro &&
      Object.values(clonedTree.nodes).some(
        (n) =>
          isLibraryKind(n.data.name) &&
          libraryBlocks[n.data.name].access === "pro"
      )
    ) {
      onClose()
      show()
      return
    }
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

/** Provides the right-click menu (duplicate / delete) for every block inside. */
export function BlockActionsScope({ children }: BlockActionsScopeProps) {
  const { actions } = useEditor()
  const [request, setRequest] = useState<BlockMenuRequest | null>(null)

  const openBlockMenu = useCallback(
    (nextRequest: BlockMenuRequest) => {
      if (nextRequest.nodeId === "ROOT") {
        return
      }

      actions.selectNode(nextRequest.nodeId)
      setRequest(clampMenuPosition(nextRequest))
    },
    [actions]
  )
  const closeBlockMenu = useCallback(() => setRequest(null), [])
  const contextValue = useMemo(() => ({ openBlockMenu }), [openBlockMenu])

  return (
    <BlockMenuProvider value={contextValue}>
      {children}
      <BlockActionsMenu request={request} onClose={closeBlockMenu} />
    </BlockMenuProvider>
  )
}
