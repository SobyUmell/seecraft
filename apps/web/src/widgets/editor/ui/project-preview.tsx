"use client"

import { useState } from "react"
import { Button } from "@workspace/ui/components/button"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"
import {
  editorViewportOptions,
  getViewportCanvasWidth,
  type EditorViewport,
} from "./editor-responsive"
import { ProjectRenderer } from "./project-renderer"

type ProjectPreviewProps = {
  content: Record<string, unknown>
  onClose: () => void
  initialViewport: EditorViewport
}

export function ProjectPreview({
  content,
  onClose,
  initialViewport,
}: ProjectPreviewProps) {
  const [viewport, setViewport] = useState<EditorViewport>(initialViewport)
  const viewportWidth = getViewportCanvasWidth(viewport)

  return (
    <div className="fixed inset-0 z-50 bg-black/50 p-4 backdrop-blur-sm">
      <Card className="mx-auto flex h-full w-full max-w-5xl flex-col">
        <CardHeader className="flex-row items-center justify-between gap-4">
          <div className="grid gap-2">
            <CardTitle>Project preview</CardTitle>
            <div className="flex flex-wrap gap-2">
              {editorViewportOptions.map((option) => (
                <Button
                  key={option.value}
                  size="sm"
                  variant={viewport === option.value ? "default" : "outline"}
                  onClick={() => setViewport(option.value)}
                >
                  {option.label}
                </Button>
              ))}
            </div>
          </div>
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
        </CardHeader>
        <CardContent className="overflow-auto">
          <div
            className="mx-auto min-h-[480px] max-w-full rounded-xl border border-border bg-card p-8 transition-all duration-200"
            style={{ width: viewportWidth ? `${viewportWidth}px` : "100%" }}
          >
            <ProjectRenderer content={content} viewport={viewport} />
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
