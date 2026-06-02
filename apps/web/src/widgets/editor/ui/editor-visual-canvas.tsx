"use client"

import { Element, Frame } from "@craftjs/core"
import {
  Background,
  Controls,
  MiniMap,
  ReactFlow,
  applyNodeChanges,
  type Node,
  type NodeChange,
  type NodeProps,
} from "@xyflow/react"
import "@xyflow/react/dist/style.css"
import { useCallback, useState } from "react"
import { ButtonBlock, Canvas, TextBlock } from "./craft-nodes"

type EditorVisualCanvasProps = {
  stageWidth: number
  onSelectPage: () => void
}

type PageCanvasNodeData = {
  stageWidth: number
  onSelectPage: () => void
}

type PageCanvasNodeType = Node<PageCanvasNodeData, "pageCanvas">

function RegularCanvasCard({
  stageWidth,
  onSelectPage,
}: {
  stageWidth: number
  onSelectPage: () => void
}) {
  return (
    <div
      className="visual-node overflow-hidden rounded-2xl border border-border bg-card shadow-2xl"
      onPointerDownCapture={onSelectPage}
    >
      <div className="visual-node-drag-handle flex cursor-grab items-center justify-between gap-3 border-b border-border bg-muted/60 px-4 py-2 text-xs font-medium text-muted-foreground active:cursor-grabbing">
        <span>Page canvas</span>
      </div>
      <div className="bg-background p-6 sm:p-8">
        <div data-canvas-stage="true" style={{ width: stageWidth }}>
          <Frame>
            <Element
              is={Canvas}
              canvas
              className="min-h-[480px] border border-border bg-background"
              padding={32}
            >
              <TextBlock
                text="Start editing your landing page"
                fontSize={32}
                color="#18181b"
              />
              <ButtonBlock text="Call to action" variant="default" />
            </Element>
          </Frame>
        </div>
      </div>
    </div>
  )
}

function PageCanvasNode({ data }: NodeProps<PageCanvasNodeType>) {
  return (
    <RegularCanvasCard
      stageWidth={data.stageWidth}
      onSelectPage={data.onSelectPage}
    />
  )
}

const nodeTypes = {
  pageCanvas: PageCanvasNode,
}

export function EditorVisualCanvas({
  stageWidth,
  onSelectPage,
}: EditorVisualCanvasProps) {
  const [nodes, setNodes] = useState<PageCanvasNodeType[]>([
    {
      id: "page-canvas",
      type: "pageCanvas",
      position: { x: 80, y: 80 },
      data: { stageWidth, onSelectPage },
      dragHandle: ".visual-node-drag-handle",
    },
  ])

  const handleNodesChange = useCallback(
    (changes: NodeChange<PageCanvasNodeType>[]) => {
      setNodes((currentNodes) =>
        applyNodeChanges(changes, currentNodes).map((node) => ({
          ...node,
          data: { stageWidth, onSelectPage },
        }))
      )
    },
    [onSelectPage, stageWidth]
  )

  return (
    <div className="relative h-full min-h-0 overflow-hidden bg-muted/30">
      <div className="pointer-events-none absolute bottom-4 left-4 z-20 rounded-full border border-border/70 bg-background/90 px-3 py-1.5 text-xs text-muted-foreground shadow-sm">
        Pan and zoom with React Flow controls. Drag the page header to move it.
      </div>
      <ReactFlow
        nodes={nodes.map((node) => ({
          ...node,
          data: { stageWidth, onSelectPage },
        }))}
        edges={[]}
        nodeTypes={nodeTypes}
        onNodesChange={handleNodesChange}
        onPaneClick={onSelectPage}
        fitView
        fitViewOptions={{ padding: 0.25 }}
        minZoom={0.25}
        maxZoom={2}
        defaultViewport={{ x: 24, y: 24, zoom: 0.8 }}
        className="bg-[radial-gradient(circle_at_1px_1px,hsl(var(--border))_1px,transparent_0)] [background-size:24px_24px]"
      >
        <Background gap={24} size={0.5} />
        <MiniMap pannable zoomable />
        <Controls fitViewOptions={{ padding: 0.25 }} />
      </ReactFlow>
    </div>
  )
}
