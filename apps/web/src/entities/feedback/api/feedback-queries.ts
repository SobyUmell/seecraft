"use client"

import { useGetProjectFeedback, useSubmitProjectFeedback } from "@/shared/api"

export function useProjectFeedbackQuery(projectId: string) {
  return useGetProjectFeedback(projectId)
}

export function useSubmitFeedbackMutation() {
  return useSubmitProjectFeedback()
}
