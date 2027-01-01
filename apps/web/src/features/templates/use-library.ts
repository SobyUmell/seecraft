"use client"

import { useQueryClient } from "@tanstack/react-query"
import { useSession } from "@/entities/session"
import {
  useGetTemplates,
  getGetTemplatesQueryKey,
  useSaveTemplate,
  useDeleteTemplate,
  useRenameTemplate,
} from "@/shared/api"

export function useLibrary() {
  const { user } = useSession()
  const client = useQueryClient()
  const queryKey = [...getGetTemplatesQueryKey(), user?.id]
  const list = useGetTemplates({ query: { queryKey, enabled: !!user } })
  const mutation = { onSuccess: () => client.invalidateQueries({ queryKey }) }
  const save = useSaveTemplate({ mutation })
  const remove = useDeleteTemplate({ mutation })
  const rename = useRenameTemplate({ mutation })
  return { list, items: list.data?.data.templates ?? [], save, remove, rename }
}
