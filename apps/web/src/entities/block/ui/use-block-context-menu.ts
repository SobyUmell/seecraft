"use client"

import type { MouseEvent } from "react"
import { useBlockMenu } from "../model/block-menu-context"

export function useBlockContextMenu(nodeId: string) {
  const blockMenu = useBlockMenu()

  return (event: MouseEvent<HTMLElement>) => {
    if (!blockMenu || nodeId === "ROOT") {
      return
    }

    event.preventDefault()
    event.stopPropagation()
    blockMenu.openBlockMenu({
      nodeId,
      x: event.clientX,
      y: event.clientY,
    })
  }
}
