"use client"

import { useEffect, useRef, useState, Component, type ReactNode } from "react"
import {
  useGetProjectThumbnail,
  getGetProjectThumbnailQueryKey,
} from "@/shared/api"
import { useTranslations } from "@/shared/i18n"
import type { ProjectSummary } from "@/entities/project"
import { ProjectRenderer } from "@/widgets/published-page"

class PreviewBoundary extends Component<{
  children: ReactNode
  fallback: string
}> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

export function ProjectThumbnail({ project }: { project: ProjectSummary }) {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)
  const [width, setWidth] = useState(0)
  const t = useTranslations()
  useEffect(() => {
    const el = ref.current!
    const resize = new ResizeObserver(([entry]) => {
      if (entry) setWidth(entry.contentRect.width)
    })
    const visibility = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) {
        setVisible(true)
        visibility.disconnect()
      }
    })
    resize.observe(el)
    visibility.observe(el)
    return () => {
      resize.disconnect()
      visibility.disconnect()
    }
  }, [])
  const query = useGetProjectThumbnail(project.id, {
    query: {
      enabled: visible,
      staleTime: Infinity,
      retry: 1,
      queryKey: [
        ...getGetProjectThumbnailQueryKey(project.id),
        project.ownerId,
        project.updatedAt,
      ],
    },
  })
  return (
    <div
      aria-hidden
      inert
      className="pointer-events-none relative mx-4 mt-4 aspect-[1.9] overflow-hidden rounded-t-md border border-b-0 bg-white text-xs text-muted-foreground shadow-sm select-none"
      ref={ref}
    >
      {query.isError ? (
        <span className="grid h-full place-items-center">{t.noThumbnail}</span>
      ) : query.data && width ? (
        <div
          data-project-thumbnail=""
          className="absolute top-0 left-0 w-[1024px] origin-top-left"
          style={{ transform: `scale(${width / 1024})` }}
        >
          <PreviewBoundary key={project.updatedAt} fallback={t.noThumbnail}>
            <ProjectRenderer
              viewport="desktop"
              content={query.data.data}
              thumbnail
            />
          </PreviewBoundary>
        </div>
      ) : (
        <div className="m-4 h-3 w-2/3 animate-pulse rounded bg-muted" />
      )}
    </div>
  )
}
