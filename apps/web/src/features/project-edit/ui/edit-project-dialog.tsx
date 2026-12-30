"use client"

import { useState } from "react"
import { useInvalidateProjects, type ProjectSummary } from "@/entities/project"
import { useUpdateProjectMetadata } from "@/shared/api"
import { useTranslations } from "@/shared/i18n"
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@workspace/ui/components/alert"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@workspace/ui/components/alert-dialog"
import { Input } from "@workspace/ui/components/input"

type EditProjectDialogProps = {
  /** The project being edited; the dialog is open while this is set. */
  project: ProjectSummary | null
  onClose: () => void
  onUpdated?: () => void
}

export function EditProjectDialog({
  project,
  onClose,
  onUpdated,
}: EditProjectDialogProps) {
  return (
    <AlertDialog
      open={Boolean(project)}
      onOpenChange={(open) => {
        if (!open) {
          onClose()
        }
      }}
    >
      {project ? (
        <EditProjectForm
          key={project.id}
          project={project}
          onClose={onClose}
          onUpdated={onUpdated}
        />
      ) : null}
    </AlertDialog>
  )
}

function EditProjectForm({
  project,
  onClose,
  onUpdated,
}: EditProjectDialogProps & { project: ProjectSummary }) {
  const t = useTranslations()
  const invalidateProjects = useInvalidateProjects()
  const mutation = useUpdateProjectMetadata()
  const [title, setTitle] = useState(project.title)
  const [description, setDescription] = useState(project.description ?? "")
  const [error, setError] = useState<string | null>(null)

  async function save() {
    const trimmedTitle = title.trim()
    if (trimmedTitle.length < 2) {
      setError(t.projectTitleTooShort)
      return
    }

    try {
      await mutation.mutateAsync({
        projectId: project.id,
        data: {
          title: trimmedTitle,
          description: description.trim(),
        },
      })
      await invalidateProjects(project.id)
      onClose()
      onUpdated?.()
    } catch (saveError) {
      setError(
        saveError instanceof Error ? saveError.message : t.projectCouldNotUpdate
      )
    }
  }

  return (
    <AlertDialogContent>
      <AlertDialogHeader>
        <AlertDialogTitle>{t.projectEditTitle}</AlertDialogTitle>
        <AlertDialogDescription>
          {t.projectEditDescription}
        </AlertDialogDescription>
      </AlertDialogHeader>
      <div className="grid gap-3">
        {error ? (
          <Alert variant="destructive">
            <AlertTitle>{t.projectCouldNotUpdate}</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        ) : null}
        <div className="grid gap-1.5">
          <label className="text-sm font-medium" htmlFor="project-title">
            {t.projectName}
          </label>
          <Input
            id="project-title"
            value={title}
            onChange={(event) => {
              setTitle(event.target.value)
              setError(null)
            }}
          />
        </div>
        <div className="grid gap-1.5">
          <label className="text-sm font-medium" htmlFor="project-description">
            {t.projectDescription}
          </label>
          <Input
            id="project-description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
          />
        </div>
      </div>
      <AlertDialogFooter>
        <AlertDialogCancel disabled={mutation.isPending}>
          {t.cancel}
        </AlertDialogCancel>
        <AlertDialogAction
          disabled={mutation.isPending}
          onClick={(event) => {
            event.preventDefault()
            void save()
          }}
        >
          {mutation.isPending ? t.saving : t.save}
        </AlertDialogAction>
      </AlertDialogFooter>
    </AlertDialogContent>
  )
}
