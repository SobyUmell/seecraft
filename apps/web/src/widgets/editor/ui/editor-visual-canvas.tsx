"use client"

import { Editor, Element, Frame } from "@craftjs/core"
import {
  useCallback,
  useEffect,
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
import { Input } from "@workspace/ui/components/input"
import type {
  FlowPosition,
  PopupDefinition,
  PopupFrame,
  SerializedTree,
} from "@/src/entities/project/model/editor-content"
import {
  getCraftEditorState,
  type CraftEditorQuery,
  type CraftEditorState,
} from "../model/craft-editor-state"
import { getPopupToolboxEditorId } from "../model/toolbox-editor-context"
import { ButtonBlock, Canvas, InputBlock, TextBlock } from "./craft-nodes"
import { EditorNodeCommandScope } from "./editor-node-command-menu"
import { Field } from "./editor-form-controls"
import type { EditorViewport } from "./editor-responsive"
import { EditorViewportProvider } from "./editor-viewport-context"
import { PopupCanvasStage } from "./popup-canvas-editor"
import { ToolboxEditorRegistration } from "./toolbox-editor-registration"

type EditorVisualCanvasProps = {
  stageWidth: number
  popups: PopupDefinition[]
  selectedPopupId: string | null
  viewport: EditorViewport
  onSelectPage: () => void
  onSelectPopup: (popupId: string | null) => void
  onUpdatePopup: (popupId: string, patch: Partial<PopupDefinition>) => void
  onUpdatePopupFrame: (
    popupId: string,
    key: keyof PopupFrame,
    value: number | string
  ) => void
  onUpdatePopupContent: (popupId: string, content: SerializedTree) => void
  onUpdatePopupPosition: (popupId: string, position: FlowPosition) => void
  onDeletePopup: (popupId: string) => void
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
              is="div"
              canvas
              className="min-h-[480px] rounded-2xl border border-border bg-background p-8"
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

function PopupCanvasCard({
  popup,
  isSelected,
  scale,
  viewport,
  onSelectPopup,
  onUpdatePopup,
  onUpdatePopupFrame,
  onUpdatePopupContent,
  onUpdatePopupPosition,
  onDeletePopup,
}: {
  popup: PopupDefinition
  isSelected: boolean
  scale: number
  viewport: EditorViewport
  onSelectPopup: (popupId: string) => void
  onUpdatePopup: (popupId: string, patch: Partial<PopupDefinition>) => void
  onUpdatePopupFrame: (
    popupId: string,
    key: keyof PopupFrame,
    value: number | string
  ) => void
  onUpdatePopupContent: (popupId: string, content: SerializedTree) => void
  onUpdatePopupPosition: (popupId: string, position: FlowPosition) => void
  onDeletePopup: (popupId: string) => void
}) {
  const dragStateRef = useRef<DragState | null>(null)

  function updateNumberFrame(key: keyof PopupFrame, value: string) {
    onUpdatePopupFrame(popup.id, key, Number(value || 0))
  }

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    event.preventDefault()
    event.stopPropagation()
    event.currentTarget.setPointerCapture(event.pointerId)
    dragStateRef.current = {
      pointerId: event.pointerId,
      startClientX: event.clientX,
      startClientY: event.clientY,
      startPosition: popup.flowPosition,
    }
    onSelectPopup(popup.id)
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    const dragState = dragStateRef.current
    if (!dragState || dragState.pointerId !== event.pointerId) {
      return
    }

    event.preventDefault()
    onUpdatePopupPosition(popup.id, {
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
      className="visual-node absolute w-[960px] overflow-hidden rounded-2xl border border-border bg-card shadow-2xl"
      style={{ left: popup.flowPosition.x, top: popup.flowPosition.y }}
    >
      <div
        className="visual-node-drag-handle flex cursor-grab items-center justify-between gap-3 border-b border-border bg-muted/60 px-4 py-2 text-xs font-medium text-muted-foreground active:cursor-grabbing"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
      >
        <button
          type="button"
          className="text-left text-foreground"
          onClick={() => onSelectPopup(popup.id)}
        >
          <span className="block text-[10px] tracking-[0.18em] text-muted-foreground uppercase">
            Popup canvas
          </span>
          <span className="block text-sm font-semibold">{popup.name}</span>
        </button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => onDeletePopup(popup.id)}
        >
          Delete
        </Button>
      </div>

      {isSelected ? (
        <div className="grid gap-4 bg-background p-4">
          <div className="grid gap-3 rounded-2xl border border-border/70 bg-muted/30 p-3 md:grid-cols-3 xl:grid-cols-6">
            <Field label="Name">
              <Input
                value={popup.name}
                onChange={(event) =>
                  onUpdatePopup(popup.id, { name: event.target.value })
                }
              />
            </Field>
            <Field label="Width">
              <Input
                type="number"
                value={popup.frame.width}
                onChange={(event) =>
                  updateNumberFrame("width", event.target.value)
                }
              />
            </Field>
            <Field label="Overlay">
              <Input
                value={popup.frame.overlayColor}
                onChange={(event) =>
                  onUpdatePopupFrame(
                    popup.id,
                    "overlayColor",
                    event.target.value
                  )
                }
              />
            </Field>
            <Field label="Panel">
              <Input
                value={popup.frame.panelBackground}
                onChange={(event) =>
                  onUpdatePopupFrame(
                    popup.id,
                    "panelBackground",
                    event.target.value
                  )
                }
              />
            </Field>
            <Field label="Radius">
              <Input
                type="number"
                value={popup.frame.borderRadius}
                onChange={(event) =>
                  updateNumberFrame("borderRadius", event.target.value)
                }
              />
            </Field>
            <Field label="Padding">
              <Input
                type="number"
                value={popup.frame.padding}
                onChange={(event) =>
                  updateNumberFrame("padding", event.target.value)
                }
              />
            </Field>
          </div>

          <PopupCanvasEditor
            popup={popup}
            viewport={viewport}
            onUpdatePopupContent={onUpdatePopupContent}
          />
        </div>
      ) : (
        <button
          type="button"
          className="block w-full bg-background p-5 text-left"
          onClick={() => onSelectPopup(popup.id)}
        >
          <div
            className="mx-auto max-w-full border border-border shadow-lg"
            style={{
              width: Math.min(popup.frame.width, 520),
              background: popup.frame.panelBackground,
              borderRadius: popup.frame.borderRadius,
              padding: popup.frame.padding,
            }}
          >
            <div className="rounded-2xl border border-dashed border-border bg-background/70 p-6">
              <div className="text-sm font-semibold text-foreground">
                {popup.name}
              </div>
              <p className="mt-2 text-xs leading-5 text-muted-foreground">
                Select this popup to edit its shell and Craft canvas.
              </p>
            </div>
          </div>
        </button>
      )}
    </div>
  )
}

function PopupCanvasEditor({
  popup,
  viewport,
  onUpdatePopupContent,
}: {
  popup: PopupDefinition
  viewport: EditorViewport
  onUpdatePopupContent: (popupId: string, content: SerializedTree) => void
}) {
  const craftCanvasStateUpdateRef = useRef<number | null>(null)
  const [craftCanvasState, setCraftCanvasState] = useState<CraftEditorState>({
    nodes: {},
  })
  const handleNodesChange = useCallback((query: CraftEditorQuery) => {
    const nextState = getCraftEditorState(query)

    if (typeof window === "undefined") {
      setCraftCanvasState(nextState)
      return
    }

    if (craftCanvasStateUpdateRef.current !== null) {
      window.clearTimeout(craftCanvasStateUpdateRef.current)
    }

    craftCanvasStateUpdateRef.current = window.setTimeout(() => {
      craftCanvasStateUpdateRef.current = null
      setCraftCanvasState(nextState)
    }, 0)
  }, [])
  const handleContentChange = useCallback(
    (content: SerializedTree) => onUpdatePopupContent(popup.id, content),
    [onUpdatePopupContent, popup.id]
  )

  useEffect(() => {
    return () => {
      if (craftCanvasStateUpdateRef.current !== null) {
        window.clearTimeout(craftCanvasStateUpdateRef.current)
      }
    }
  }, [])

  return (
    <Editor
      resolver={{
        Canvas,
        TextBlock,
        ButtonBlock,
        InputBlock,
      }}
      onNodesChange={handleNodesChange}
    >
      <EditorViewportProvider viewport={viewport}>
        <EditorNodeCommandScope>
          <ToolboxEditorRegistration
            editorId={getPopupToolboxEditorId(popup.id)}
            label={popup.name}
            viewport={viewport}
            craftEditorState={craftCanvasState}
          />
          <PopupCanvasStage
            popup={popup}
            onContentChange={handleContentChange}
          />
        </EditorNodeCommandScope>
      </EditorViewportProvider>
    </Editor>
  )
}

export function EditorVisualCanvas({
  stageWidth,
  popups,
  selectedPopupId,
  viewport,
  onSelectPage,
  onSelectPopup,
  onUpdatePopup,
  onUpdatePopupFrame,
  onUpdatePopupContent,
  onUpdatePopupPosition,
  onDeletePopup,
}: EditorVisualCanvasProps) {
  const [canvasPosition, setCanvasPosition] = useState<FlowPosition>({
    x: 80,
    y: 80,
  })
  const [scale, setScale] = useState(0.8)

  return (
    <div className="relative h-full min-h-[620px] overflow-hidden bg-muted/30">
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
            {popups.map((popup) => (
              <PopupCanvasCard
                key={popup.id}
                popup={popup}
                isSelected={popup.id === selectedPopupId}
                scale={scale}
                viewport={viewport}
                onSelectPopup={onSelectPopup}
                onUpdatePopup={onUpdatePopup}
                onUpdatePopupFrame={onUpdatePopupFrame}
                onUpdatePopupContent={onUpdatePopupContent}
                onUpdatePopupPosition={onUpdatePopupPosition}
                onDeletePopup={onDeletePopup}
              />
            ))}
          </div>
        </TransformComponent>
      </TransformWrapper>
    </div>
  )
}
