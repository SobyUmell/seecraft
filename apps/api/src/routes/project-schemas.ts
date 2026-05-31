import { z } from "zod"

export const projectSchema = z.object({
  title: z.string().min(2).max(120),
  description: z.string().max(500).optional(),
  content: z.any(),
})

export const publishSchema = z.object({
  isPublished: z.boolean(),
})
