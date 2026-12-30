"use client"
import { useState, type FormEvent } from "react"
import { toast } from "sonner"
import { useSubmitFeedbackMutation, collectFeedback } from "@/entities/feedback"
import { useTranslations } from "@/shared/i18n"

export function useFormFeedback(projectId?: string) {
  const t = useTranslations()
  const submitFeedback = useSubmitFeedbackMutation()
  const [formStatus, setFormStatus] = useState<Record<string, string>>({})

  async function handleSubmit(
    nodeId: string,
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault()
    const form = event.currentTarget
    function status(message: string) {
      setFormStatus((current) => ({ ...current, [nodeId]: message }))
    }
    if (!projectId) {
      status(t.rendererPreviewFormsDisabled)
      return
    }
    const data = collectFeedback(new FormData(form))
    status(t.rendererSending)
    try {
      await submitFeedback.mutateAsync({ projectId, data: { data } })
      form.reset()
      toast.success(t.rendererFeedbackSent)
      status(t.rendererFeedbackSentStatus)
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : t.rendererFeedbackSendFailed
      )
      status(
        error instanceof Error
          ? error.message
          : t.rendererFeedbackSendFailedStatus
      )
    }
  }
  return { formStatus, handleSubmit }
}
