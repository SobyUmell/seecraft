"use client"

import { createContext, useContext } from "react"

export type BlockMenuRequest = {
  nodeId: string
  x: number
  y: number
}

type BlockMenuContextValue = {
  openBlockMenu: (request: BlockMenuRequest) => void
}

const BlockMenuContext = createContext<BlockMenuContextValue | null>(null)

/**
 * Blocks only know that "a menu can be opened"; the menu itself is provided
 * by the `block-actions` feature, which keeps the entity free of feature code.
 */
export const BlockMenuProvider = BlockMenuContext.Provider

export function useBlockMenu() {
  return useContext(BlockMenuContext)
}
