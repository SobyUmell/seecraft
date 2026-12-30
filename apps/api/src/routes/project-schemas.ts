import { z } from "zod"

import { projectContentSchema } from "./content-schema.js"

export const projectMetadataSchema = z.object({
  title: z.string().min(2).max(120),
  description: z.string().max(500).optional(),
})

export const projectSchema = projectMetadataSchema.extend({
  content: projectContentSchema,
})

export const publishSchema = z.object({
  isPublished: z.boolean(),
})

export const feedbackSchema = z.object({
  data: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])),
})
