"use client"

import { Element, Frame } from "@craftjs/core"
import {
  useRef,
  useState,
  type PointerEvent,
} from "react"
import {
  TransformComponent,
  TransformWrapper,
  useControls,
} from "react-zoom-pan-pinch"
import { Button } from "@workspace/ui/components/button"
import type { FlowPosition } from "@/src/entities/project/model/editor-content"
import { ButtonBlock, Canvas, TextBlock } from "./craft-nodes"

type EditorVisualCanvasProps = {
  stageWidth: number
  onSelectPage: () => void
}

type DragState = {
  pointerId: number
  startClientX: number
  startClientY: number
  startPosition: FlowPosition
}

const minZoom = 0.25
const maxZoom = 2
const visualWorkspaceWidth = 2600
const visualWorkspaceHeight = 1800

function VisualCanvasControls({ scale }: { scale: number }) {
  const { zoomIn, zoomOut, resetTransform, centerView } = useControls()

  return (
    <div className="absolute top-4 right-4 z-20 flex items-center gap-2 rounded-2xl border border-border/70 bg-background/95 p-2 shadow-lg">
      <Button type="button" size="sm" variant="ghost" onClick={() => zoomOut()}>
        -
      </Button>
      <button
        type="button"
        className="min-w-14 rounded-lg px-2 py-1 text-xs font-medium text-foreground hover:bg-muted"
        onClick={() => resetTransform()}
      >
        {Math.round(scale * 100)}%
      </button>
      <Button type="button" size="sm" variant="ghost" onClick={() => zoomIn()}>
        +
      </Button>
      <Button
        type="button"
        size="sm"
        variant="outline"
        onClick={() => centerView(0.8)}
      >
        Center
      </Button>
    </div>
  )
}

function RegularCanvasCard({
  stageWidth,
  position,
  scale,
  onDrag,
  onSelectPage,
}: {
  stageWidth: number
  position: FlowPosition
  scale: number
  onDrag: (position: FlowPosition) => void
  onSelectPage: () => void
}) {
  const dragStateRef = useRef<DragState | null>(null)

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    event.preventDefault()
    event.stopPropagation()
    event.currentTarget.setPointerCapture(event.pointerId)
    dragStateRef.current = {
      pointerId: event.pointerId,
      startClientX: event.clientX,
      startClientY: event.clientY,
      startPosition: position,
    }
    onSelectPage()
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    const dragState = dragStateRef.current
    if (!dragState || dragState.pointerId !== event.pointerId) {
      return
    }

    event.preventDefault()
    onDrag({
      x:
        dragState.startPosition.x +
        (event.clientX - dragState.startClientX) / scale,
      y:
        dragState.startPosition.y +
        (event.clientY - dragState.startClientY) / scale,
    })
  }

  function handlePointerEnd(event: PointerEvent<HTMLDivElement>) {
    const dragState = dragStateRef.current
    if (!dragState || dragState.pointerId !== event.pointerId) {
      return
    }

    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
    dragStateRef.current = null
  }

  return (
    <div
      className="visual-node absolute overflow-hidden rounded-2xl border border-border bg-card shadow-2xl"
      style={{ left: position.x, top: position.y }}
      onPointerDownCapture={onSelectPage}
    >
      <div
        className="visual-node-drag-handle flex cursor-grab items-center justify-between gap-3 border-b border-border bg-muted/60 px-4 py-2 text-xs font-medium text-muted-foreground active:cursor-grabbing"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
      >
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

export function EditorVisualCanvas({
  stageWidth,
  onSelectPage,
}: EditorVisualCanvasProps) {
  const [canvasPosition, setCanvasPosition] = useState<FlowPosition>({
    x: 80,
    y: 80,
  })
  const [scale, setScale] = useState(0.8)

  return (
    <div className="relative h-full min-h-0 overflow-hidden bg-muted/30">
      <TransformWrapper
        initialScale={0.8}
        initialPositionX={24}
        initialPositionY={24}
        minScale={minZoom}
        maxScale={maxZoom}
        limitToBounds={false}
        centerOnInit={false}
        doubleClick={{ disabled: true }}
        panning={{ excluded: [".visual-node", "input", "button"] }}
        wheel={{ excluded: ["input", "button"] }}
        onTransform={(_, state) => setScale(state.scale)}
      >
        <VisualCanvasControls scale={scale} />
        <TransformComponent
          wrapperClass="!h-full !w-full"
          contentClass="!h-[1800px] !w-[2600px]"
        >
          <div
            className="relative h-full w-full bg-[radial-gradient(circle_at_1px_1px,hsl(var(--border))_1px,transparent_0)] [background-size:24px_24px]"
            style={{
              width: visualWorkspaceWidth,
              height: visualWorkspaceHeight,
            }}
            onPointerDown={(event) => {
              if (event.target === event.currentTarget) {
                onSelectPage()
              }
            }}
          >
            <RegularCanvasCard
              stageWidth={stageWidth}
              position={canvasPosition}
              scale={scale}
              onDrag={setCanvasPosition}
              onSelectPage={onSelectPage}
            />
          </div>
        </TransformComponent>
      </TransformWrapper>
    </div>
  )
}
