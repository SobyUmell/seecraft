"use client"

import { useEffect, useMemo, useState } from "react"

import {
  TextView,
  LibraryView,
  isLibraryKind,
  ButtonView,
  InputView,
  ImageView,
  VideoView,
  getCanvasClassName,
  getCanvasStyle,
  getInputBlockStyle,
  getPageCanvasStyle,
  resolveResponsiveProps,
  resolveViewportFromWidth,
  type EditorViewport,
} from "@/entities/block"
import { useFormFeedback } from "./use-form-feedback"
import {
  getSerializedNodeName,
  normalizeEditorProjectContent,
} from "@/entities/project"
import { useTranslations } from "@/shared/i18n"

function getInputName(props: Record<string, unknown>, fallback: string) {
  if (typeof props.name === "string" && props.name.trim()) {
    return props.name.trim()
  }

  if (typeof props.placeholder === "string" && props.placeholder.trim()) {
    const name = props.placeholder
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "_")
      .replace(/^_+|_+$/g, "")

    if (name) {
      return name
    }
  }

  return fallback
}

type ProjectRendererProps = {
  content: Record<string, unknown>
  viewport?: EditorViewport
  projectId?: string
  thumbnail?: boolean
}

export function ProjectRenderer({
  content,
  viewport,
  projectId,
  thumbnail = false,
}: ProjectRendererProps) {
  const t = useTranslations()
  const projectContent = useMemo(
    () => normalizeEditorProjectContent(content),
    [content]
  )
  const { formStatus, handleSubmit } = useFormFeedback(projectId)
  const [detectedViewport, setDetectedViewport] = useState<EditorViewport>(
    viewport ?? "desktop"
  )
  const resolvedViewport = viewport ?? detectedViewport

  useEffect(() => {
    if (viewport) {
      return
    }

    function syncViewport() {
      setDetectedViewport(resolveViewportFromWidth(window.innerWidth))
    }

    syncViewport()
    window.addEventListener("resize", syncViewport)

    return () => window.removeEventListener("resize", syncViewport)
  }, [viewport])

  function renderNode(nodeId: string): React.ReactNode {
    const node = projectContent.page[nodeId]
    if (!node) {
      return null
    }

    const nodeType = getSerializedNodeName(node.type)
    const children = (node.nodes ?? []).map((childId) => renderNode(childId))
    const props = node.props ?? {}
    if (isLibraryKind(nodeType))
      return (
        <LibraryView
          key={nodeId}
          kind={nodeType}
          nodeId={nodeId}
          block={props}
          viewport={resolvedViewport}
        />
      )
    const resolved = resolveResponsiveProps(props, resolvedViewport)

    if (nodeType === "TextBlock") {
      return (
        <TextView
          block={props}
          viewport={resolvedViewport}
          key={nodeId}
          className="my-2 leading-tight"
        >
          {String(resolved.text ?? t.rendererDefaultText)}
        </TextView>
      )
    }

    if (nodeType === "ButtonBlock") {
      return (
        <ButtonView
          block={props}
          viewport={resolvedViewport}
          key={nodeId}
          type="submit"
          variant={
            (resolved.variant as
              | "default"
              | "outline"
              | "secondary"
              | "raised") ?? "default"
          }
          className="my-4"
        >
          {String(resolved.text ?? t.rendererDefaultButton)}
        </ButtonView>
      )
    }

    if (nodeType === "InputBlock") {
      return (
        <InputView
          key={nodeId}
          className={resolved.fullWidth ? "my-3 w-full" : "my-3 w-auto"}
          name={getInputName(props, nodeId)}
          placeholder={resolved.placeholder}
          fallback={t.rendererDefaultInput}
          style={getInputBlockStyle(props, resolvedViewport)}
        />
      )
    }

    if (nodeType === "ImageBlock" || nodeType === "VideoBlock") {
      if (thumbnail && nodeType === "VideoBlock")
        return (
          <div
            key={nodeId}
            className="grid aspect-video place-items-center bg-slate-800 text-6xl text-white"
          >
            ▶
          </div>
        )
      const src = String(resolved.src ?? "")
      if (!src) return null
      const media = {
        src,
        block: props,
        viewport: resolvedViewport,
        objectFit: resolved.objectFit,
      }
      return nodeType === "ImageBlock" ? (
        <ImageView key={nodeId} {...media} alt={String(resolved.alt ?? "")} />
      ) : (
        <VideoView key={nodeId} {...media} />
      )
    }
    if (nodeType === "FormBlock") {
      const status = formStatus[nodeId]

      return (
        <form
          key={nodeId}
          className={getCanvasClassName(resolved.className)}
          style={
            nodeId === "ROOT"
              ? getPageCanvasStyle(props, resolvedViewport)
              : getCanvasStyle(props, resolvedViewport)
          }
          onSubmit={(event) => void handleSubmit(nodeId, event)}
        >
          {children}
          {status ? (
            <p className="mt-2 text-sm text-muted-foreground">{status}</p>
          ) : null}
        </form>
      )
    }

    if (
      nodeType === "CanvasBlock" ||
      nodeType === "Canvas" ||
      nodeType === "div"
    ) {
      return (
        <div
          key={nodeId}
          className={getCanvasClassName(resolved.className)}
          style={
            nodeId === "ROOT"
              ? getPageCanvasStyle(props, resolvedViewport)
              : getCanvasStyle(props, resolvedViewport)
          }
        >
          {children}
        </div>
      )
    }

    return null
  }

  return <div className="relative">{renderNode("ROOT")}</div>
}
