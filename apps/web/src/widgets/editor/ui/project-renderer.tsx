"use client"

import { useEffect, useMemo, useState } from "react"
import { toast } from "sonner"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import {
  normalizeEditorProjectContent,
  type SerializedNode,
} from "@/src/entities/project/model/editor-content"
import { customInstance } from "@/src/shared/api/http-client"
import { useTranslations } from "@/src/shared/i18n/i18n-provider"
import {
  getButtonBlockStyle,
  getCanvasStyle,
  getPageCanvasStyle,
  getInputBlockStyle,
  getMediaBlockStyle,
  getTextBlockStyle,
  resolveResponsiveProps,
  resolveViewportFromWidth,
  type EditorViewport,
} from "./editor-responsive"

function getResolvedName(type: SerializedNode["type"]) {
  if (!type) {
    return undefined
  }

  if (typeof type === "string") {
    return type
  }

  return type.resolvedName
}

async function submitProjectFeedback(
  projectId: string,
  data: Record<string, string | number | boolean>
) {
  return customInstance(`/api/public/projects/${projectId}/feedback`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ data }),
  })
}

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
}

export function ProjectRenderer({
  content,
  viewport,
  projectId,
}: ProjectRendererProps) {
  const t = useTranslations()
  const projectContent = useMemo(
    () => normalizeEditorProjectContent(content),
    [content]
  )
  const [formStatus, setFormStatus] = useState<Record<string, string>>({})
  const [detectedViewport, setDetectedViewport] = useState<EditorViewport>(
    viewport ?? "desktop"
  )
  const resolvedViewport = viewport ?? detectedViewport

  useEffect(() => {
    if (viewport || typeof window === "undefined") {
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

    const nodeType = getResolvedName(node.type)
    const children = (node.nodes ?? []).map((childId) => renderNode(childId))
    const props = node.props ?? {}
    const resolved = resolveResponsiveProps(props, resolvedViewport)

    if (nodeType === "TextBlock") {
      return (
        <p
          key={nodeId}
          className="my-2 leading-tight"
          style={getTextBlockStyle(props, resolvedViewport)}
        >
          {String(resolved.text ?? t.rendererDefaultText)}
        </p>
      )
    }

    if (nodeType === "ButtonBlock") {
      return (
        <Button
          key={nodeId}
          type="submit"
          variant={
            (resolved.variant as "default" | "outline" | "secondary") ??
            "default"
          }
          className="my-4"
          style={getButtonBlockStyle(props, resolvedViewport)}
        >
          {String(resolved.text ?? t.rendererDefaultButton)}
        </Button>
      )
    }

    if (nodeType === "InputBlock") {
      return (
        <Input
          key={nodeId}
          className={resolved.fullWidth ? "my-3 w-full" : "my-3 w-auto"}
          name={getInputName(props, nodeId)}
          placeholder={String(resolved.placeholder ?? t.rendererDefaultInput)}
          style={getInputBlockStyle(props, resolvedViewport)}
        />
      )
    }

    if (nodeType === "ImageBlock") {
      const src = String(resolved.src ?? "")

      if (!src) {
        return null
      }

      return (
        <img
          key={nodeId}
          src={src}
          alt={String(resolved.alt ?? "")}
          className="my-4 block h-auto w-full"
          style={getMediaBlockStyle(props, resolvedViewport)}
        />
      )
    }

    if (nodeType === "VideoBlock") {
      const src = String(resolved.src ?? "")

      if (!src) {
        return null
      }

      return (
        <video
          key={nodeId}
          src={src}
          controls
          className="my-4 block w-full"
          style={getMediaBlockStyle(props, resolvedViewport)}
        />
      )
    }

    if (nodeType === "FormBlock") {
      const status = formStatus[nodeId]

      return (
        <form
          key={nodeId}
          className={String(resolved.className ?? "")}
          style={
            nodeId === "ROOT"
              ? getPageCanvasStyle(props, resolvedViewport)
              : getCanvasStyle(props, resolvedViewport)
          }
          onSubmit={(event) => {
            event.preventDefault()
            const form = event.currentTarget

            if (!projectId) {
              setFormStatus((current) => ({
                ...current,
                [nodeId]: t.rendererPreviewFormsDisabled,
              }))
              return
            }

            const data = Object.fromEntries(
              Array.from(new FormData(form).entries()).map(([key, value]) => [
                key,
                String(value),
              ])
            )

            setFormStatus((current) => ({
              ...current,
              [nodeId]: t.rendererSending,
            }))
            void submitProjectFeedback(projectId, data)
              .then(() => {
                form.reset()
                toast.success(t.rendererFeedbackSent)
                setFormStatus((current) => ({
                  ...current,
                  [nodeId]: t.rendererFeedbackSentStatus,
                }))
              })
              .catch((error: unknown) => {
                toast.error(
                  error instanceof Error
                    ? error.message
                    : t.rendererFeedbackSendFailed
                )
                setFormStatus((current) => ({
                  ...current,
                  [nodeId]:
                    error instanceof Error
                      ? error.message
                      : t.rendererFeedbackSendFailedStatus,
                }))
              })
          }}
        >
          {children}
          {status ? (
            <p className="mt-2 text-sm text-muted-foreground">{status}</p>
          ) : null}
        </form>
      )
    }

    if (nodeType === "Canvas" || nodeType === "div") {
      return (
        <div
          key={nodeId}
          className={String(resolved.className ?? "")}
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
