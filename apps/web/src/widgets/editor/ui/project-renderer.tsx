"use client"

import { useEffect, useMemo, useState } from "react"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import {
  normalizeEditorProjectContent,
  type SerializedNode,
} from "@/src/entities/project/model/editor-content"
import { customInstance } from "@/src/shared/api/http-client"
import {
  getButtonBlockStyle,
  getBlockWrapperStyle,
  getCanvasStyle,
  getInputBlockStyle,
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
          {String(resolved.text ?? "Text")}
        </p>
      )
    }

    if (nodeType === "ButtonBlock") {
      return (
        <div
          key={nodeId}
          className="my-4"
          style={getBlockWrapperStyle(props, resolvedViewport)}
        >
          <Button
            type="submit"
            variant={
              (resolved.variant as "default" | "outline" | "secondary") ??
              "default"
            }
            className={resolved.fullWidth ? "w-full" : undefined}
            style={getButtonBlockStyle(props, resolvedViewport)}
          >
            {String(resolved.text ?? "Button")}
          </Button>
        </div>
      )
    }

    if (nodeType === "InputBlock") {
      return (
        <div
          key={nodeId}
          className="my-3"
          style={getBlockWrapperStyle(props, resolvedViewport)}
        >
          <Input
            name={getInputName(props, nodeId)}
            placeholder={String(resolved.placeholder ?? "Input")}
            style={getInputBlockStyle(props, resolvedViewport)}
          />
        </div>
      )
    }

    if (nodeType === "FormBlock") {
      const status = formStatus[nodeId]

      return (
        <form
          key={nodeId}
          className={String(resolved.className ?? "")}
          style={getCanvasStyle(props, resolvedViewport)}
          onSubmit={(event) => {
            event.preventDefault()
            const form = event.currentTarget

            if (!projectId) {
              setFormStatus((current) => ({
                ...current,
                [nodeId]: "Preview forms do not submit.",
              }))
              return
            }

            const data = Object.fromEntries(
              Array.from(new FormData(form).entries()).map(
                ([key, value]) => [key, String(value)]
              )
            )

            setFormStatus((current) => ({
              ...current,
              [nodeId]: "Sending...",
            }))
            void submitProjectFeedback(projectId, data)
              .then(() => {
                form.reset()
                setFormStatus((current) => ({
                  ...current,
                  [nodeId]: "Feedback sent.",
                }))
              })
              .catch((error: unknown) => {
                setFormStatus((current) => ({
                  ...current,
                  [nodeId]:
                    error instanceof Error
                      ? error.message
                      : "Could not send feedback.",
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
          style={getCanvasStyle(props, resolvedViewport)}
        >
          {children}
        </div>
      )
    }

    return null
  }

  return <div className="relative">{renderNode("ROOT")}</div>
}
