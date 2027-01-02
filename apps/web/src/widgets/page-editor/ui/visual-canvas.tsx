"use client"

import { Frame } from "@craftjs/core"
import {
  Background,
  useReactFlow,
  useStore,
  Controls,
  MiniMap,
  ReactFlow,
  applyNodeChanges,
  type Node,
  type NodeChange,
  type NodeProps,
} from "@xyflow/react"
import "@xyflow/react/dist/style.css"
import { useCallback, useState, useEffect } from "react"
import { Icons } from "@workspace/ui/icons"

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
      className="visual-node overflow-hidden rounded-lg border border-border bg-card shadow-lg"
      onPointerDownCapture={onSelectPage}
    >
      <div
        aria-hidden
        className="visual-node-drag-handle flex h-5 cursor-grab items-center justify-center border-b border-border bg-muted/60 text-muted-foreground/70 active:cursor-grabbing"
      >
        <Icons.gripHorizontal className="size-4" />
      </div>
      <div className="bg-background p-6 sm:p-8">
        <div data-canvas-stage="true" style={{ width: stageWidth }}>
          {/*
            No children/data on purpose: Frame writes them into the editor
            store during render, which updates other subscribed components
            mid-render. The project content is loaded by EditorCanvas in a
            layout effect instead.
          */}
          <Frame />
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

// Refit on workspace or device changes, never on edits, panning or zooming.
function FitOnResize({ stageWidth }: { stageWidth: number }) {
  const { fitView } = useReactFlow()
  const width = useStore((state) => state.width)
  const height = useStore((state) => state.height)
  useEffect(() => {
    if (!width || !height) return
    const frame = requestAnimationFrame(() => {
      void fitView({ padding: 0.16 })
    })
    return () => cancelAnimationFrame(frame)
  }, [fitView, width, height, stageWidth])
  return null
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
    <div className="relative h-full min-h-0 overflow-hidden bg-[#edf0f2]">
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
        fitViewOptions={{ padding: 0.16 }}
        minZoom={0.12}
        maxZoom={2}
        defaultViewport={{ x: 24, y: 24, zoom: 0.8 }}
      >
        <FitOnResize stageWidth={stageWidth} />
        <Background gap={20} size={1} color="#c5cdd1" />
        <MiniMap
          className="hidden sm:block"
          style={{ width: 144, height: 94 }}
          nodeColor="#87afa9"
          maskColor="#e0e7e9aa"
          pannable
          zoomable
        />
        <Controls
          position="bottom-center"
          orientation="horizontal"
          fitViewOptions={{ padding: 0.16 }}
        />
      </ReactFlow>
    </div>
  )
}
