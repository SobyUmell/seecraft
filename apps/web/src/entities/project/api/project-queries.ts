"use client"

import { useQueryClient } from "@tanstack/react-query"
import { useCallback } from "react"
import {
  getGetProjectByIdQueryKey,
  getGetProjectsQueryKey,
  useGetProjectById,
  useGetProjects,
  useGetPublicProjectById,
} from "@/shared/api"

export function useProjectsQuery() {
  return useGetProjects()
}

export function useProjectQuery(projectId: string) {
  return useGetProjectById(projectId, {
    query: { enabled: Boolean(projectId) },
  })
}

export function usePublicProjectQuery(projectId: string) {
  return useGetPublicProjectById(projectId)
}

/**
 * Refreshes the cached project list and, optionally, one project's details.
 * Call it after any mutation that changes projects.
 */
export function useInvalidateProjects() {
  const queryClient = useQueryClient()

  return useCallback(
    (projectId?: string) =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: getGetProjectsQueryKey() }),
        projectId
          ? queryClient.invalidateQueries({
              queryKey: getGetProjectByIdQueryKey(projectId),
            })
          : undefined,
      ]),
    [queryClient]
  )
}
