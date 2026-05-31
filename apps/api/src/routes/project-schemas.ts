import { z } from "zod"

export const projectSchema = z.object({
  title: z.string().min(2).max(120),
  description: z.string().max(500).optional(),
  content: z.any(),
})

export const publishSchema = z.object({
  isPublished: z.boolean(),
})

export const feedbackSchema = z.object({
  data: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()]))
})
