"use client"

import { useEditor, useNode } from "@craftjs/core"
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
} from "react"
import { setResponsiveProp } from "../lib/responsive"
import { useEditorViewport } from "../model/viewport-context"

type Point = { x: number; y: number }

/** Collapsed caret range at a viewport point, inside `element` only. */
function getCaretRangeAt(element: HTMLElement, { x, y }: Point) {
  let range: Range | null = null

  if (typeof document.caretPositionFromPoint === "function") {
    const position = document.caretPositionFromPoint(x, y)
    if (position) {
      range = document.createRange()
      range.setStart(position.offsetNode, position.offset)
    }
  } else if (typeof document.caretRangeFromPoint === "function") {
    range = document.caretRangeFromPoint(x, y)
  }

  if (!range || !element.contains(range.startContainer)) {
    return null
  }

  range.collapse(true)
  return range
}

/** Double-click-to-edit state for a block whose content is a `text` prop. */
export function useInlineTextEdit(propKey = "text") {
  const { actions, dom } = useNode((node) => ({ dom: node.dom }))
  const { enabled } = useEditor((state) => ({
    enabled: state.options.enabled,
  }))
  const viewport = useEditorViewport()
  const [isEditingRequested, setIsEditing] = useState(false)
  // Where the double-click landed, so the caret can be placed there.
  const [caretPoint, setCaretPoint] = useState<Point | null>(null)
  // Editing ends by itself when the editor is switched to preview.
  const isEditing = enabled && isEditingRequested

  // Craft makes blocks draggable; a draggable ancestor turns text selection
  // into a block drag, so it is switched off for the edit.
  useEffect(() => {
    const block = dom
    if (!isEditing || !block) {
      return
    }

    const initialDraggable = block.getAttribute("draggable")
    block.setAttribute("draggable", "false")

    return () => {
      if (initialDraggable === null) {
        block.removeAttribute("draggable")
      } else {
        block.setAttribute("draggable", initialDraggable)
      }
    }
  }, [dom, isEditing])

  const startEditing = useCallback(
    (event: MouseEvent<HTMLElement>) => {
      // Already editing: let the double-click select a word as usual.
      if (!enabled || isEditing) {
        return
      }

      event.preventDefault()
      event.stopPropagation()
      setCaretPoint({ x: event.clientX, y: event.clientY })
      setIsEditing(true)
    },
    [enabled, isEditing]
  )

  const commit = useCallback(
    (text: string, previous: string) => {
      setIsEditing(false)

      if (text !== previous) {
        actions.setProp((props: Record<string, unknown>) => {
          setResponsiveProp(props, viewport, propKey, text)
        })
      }
    },
    [actions, propKey, viewport]
  )

  const cancel = useCallback(() => setIsEditing(false), [])

  return { isEditing, caretPoint, blockDom: dom, startEditing, commit, cancel }
}

type InlineTextProps = {
  value: string
  isEditing: boolean
  /** Viewport point to put the caret at; defaults to the end of the text. */
  caretPoint?: Point | null
  /** The block's element: editing ends only on a press outside of it. */
  boundary: HTMLElement | null
  onCommit: (text: string, previous: string) => void
  onCancel: () => void
}

/**
 * Renders `value`; while `isEditing`, the same span becomes a plain-text
 * editable field. Enter or a press outside the block saves, Escape discards.
 */
export function InlineText({
  value,
  isEditing,
  caretPoint,
  boundary,
  onCommit,
  onCancel,
}: InlineTextProps) {
  const ref = useRef<HTMLSpanElement>(null)
  const isDoneRef = useRef(false)
  // Always the latest `finish`, for the document listener below.
  const finishRef = useRef<(save: boolean) => void>(() => {})

  useLayoutEffect(() => {
    const element = ref.current
    if (!isEditing || !element) {
      return
    }

    isDoneRef.current = false
    element.focus()

    // Caret where the user double-clicked (the native word selection is lost
    // when this span remounts), or at the end of the text as a fallback.
    let range = caretPoint ? getCaretRangeAt(element, caretPoint) : null
    if (!range) {
      range = document.createRange()
      range.selectNodeContents(element)
      range.collapse(false)
    }

    const selection = window.getSelection()
    selection?.removeAllRanges()
    selection?.addRange(range)
    // Only re-run when edit mode starts; the point is read at that moment.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isEditing])

  useEffect(() => {
    if (!isEditing) {
      return
    }

    // A press outside the block saves and leaves edit mode.
    function handleOutsidePress(event: PointerEvent) {
      if (
        !(event.target instanceof Node) ||
        !boundary?.contains(event.target)
      ) {
        finishRef.current(true)
      }
    }

    // A press inside the block but beside the text (padding, the button's
    // edges) would move focus off the field; keep it there instead.
    function handleInsidePress(event: globalThis.MouseEvent) {
      if (
        event.target instanceof Node &&
        !ref.current?.contains(event.target)
      ) {
        event.preventDefault()
      }
    }

    document.addEventListener("pointerdown", handleOutsidePress, true)
    boundary?.addEventListener("mousedown", handleInsidePress)

    return () => {
      document.removeEventListener("pointerdown", handleOutsidePress, true)
      boundary?.removeEventListener("mousedown", handleInsidePress)
    }
  }, [boundary, isEditing])

  function finish(save: boolean) {
    // Enter/Escape blur the field, which would otherwise finish it twice.
    if (isDoneRef.current) {
      return
    }
    isDoneRef.current = true

    if (save) {
      onCommit(ref.current?.textContent ?? "", value)
    } else {
      onCancel()
    }
  }

  useLayoutEffect(() => {
    finishRef.current = finish
  })

  function handleKeyDown(event: KeyboardEvent<HTMLSpanElement>) {
    // Keep keys away from the editor's canvas shortcuts.
    event.stopPropagation()

    if (event.key === "Enter") {
      event.preventDefault()
      finish(true)
    } else if (event.key === "Escape") {
      event.preventDefault()
      finish(false)
    }
  }

  if (!isEditing) {
    return <span key="view">{value}</span>
  }

  // Remounted on entering/leaving edit mode: the browser rewrites this
  // span's text nodes while typing, which React must not try to reconcile.
  return (
    <span
      key="edit"
      ref={ref}
      role="textbox"
      contentEditable="plaintext-only"
      suppressContentEditableWarning
      spellCheck={false}
      className="cursor-text outline-none"
      onKeyDown={handleKeyDown}
      onBlur={(event) => {
        // Tabbing to another control saves; focus lost without a press
        // (window switch, devtools) keeps editing until a press outside.
        const next = event.relatedTarget
        if (next instanceof Node && !boundary?.contains(next)) {
          finish(true)
        }
      }}
    >
      {value}
    </span>
  )
}
