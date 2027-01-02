import { checkAccess } from "../billing/service.js"
import { prisma } from "@repo/db"
import { z } from "zod"
import { thumbnail } from "./thumbnail.js"
import { Hono } from "hono"
import { HTTPException } from "hono/http-exception"
import { authMiddleware } from "../middleware/auth.js"
import type { AppBindings } from "../types.js"
import {
  projectMetadataSchema,
  projectSchema,
  publishSchema,
} from "./project-schemas.js"

export const projectsRouter = new Hono<AppBindings>()

async function assertProjectOwner(projectId: string, ownerId: string) {
  const project = await prisma.project.findFirst({
    where: { id: projectId, ownerId },
  })

  if (!project) {
    throw new HTTPException(404, { message: "Project not found" })
  }

  return project
}

projectsRouter.use("*", authMiddleware)

projectsRouter.get("/", async (c) => {
  const auth = c.get("auth")
  const projects = await prisma.project.findMany({
    where: { ownerId: auth.userId },
    orderBy: { updatedAt: "desc" },
  })

  return c.json({ projects })
})

projectsRouter.post("/", async (c) => {
  const auth = c.get("auth")
  const body = await c.req.json()
  const payload = projectSchema.parse(body)

  await checkAccess(auth.userId, payload.content)
  const project = await prisma.project.create({
    data: {
      ownerId: auth.userId,
      title: payload.title,
      description: payload.description,
      content: payload.content,
    },
  })

  return c.json(project, 201)
})

const summaryFields = {
  id: true,
  ownerId: true,
  title: true,
  description: true,
  isPublished: true,
  createdAt: true,
  updatedAt: true,
} as const

projectsRouter.get("/summaries", async (c) => {
  const projects = await prisma.project.findMany({
    where: { ownerId: c.get("auth").userId },
    orderBy: { updatedAt: "desc" },
    select: {
      ...summaryFields,
      workspace: true,
      _count: { select: { feedback: true } },
      feedback: {
        select: { createdAt: true },
        orderBy: { createdAt: "desc" },
        take: 1,
      },
    },
  })
  return c.json({
    projects: projects.map(({ workspace, feedback, _count, ...project }) => ({
      ...project,
      favorite: workspace?.favorite ?? false,
      feedbackCount: _count.feedback,
      unread:
        !!feedback[0] &&
        (!workspace?.seenAt || workspace.seenAt < feedback[0].createdAt),
    })),
  })
})

projectsRouter.get("/:projectId/thumbnail", async (c) => {
  const project = await prisma.project.findFirst({
    where: { id: c.req.param("projectId"), ownerId: c.get("auth").userId },
    select: { content: true },
  })
  if (!project) throw new HTTPException(404, { message: "Project not found" })
  const preview = thumbnail(project.content)
  if (!preview) throw new HTTPException(422, { message: "Preview unavailable" })
  c.header("Cache-Control", "private, no-store")
  return c.json(preview)
})

const preference = z.union([
  z.object({ favorite: z.boolean() }).strict(),
  z.object({ seenSubmissionId: z.string() }).strict(),
])
projectsRouter.patch("/:projectId/workspace", async (c) => {
  const input = preference.parse(await c.req.json())
  const projectId = c.req.param("projectId")
  const project = await prisma.project.findFirst({
    where: { id: projectId, ownerId: c.get("auth").userId },
    select: { id: true },
  })
  if (!project) throw new HTTPException(404, { message: "Project not found" })
  const where = { projectId }
  if ("favorite" in input) {
    await prisma.projectWorkspace.upsert({
      where,
      create: { projectId, ...input },
      update: input,
    })
  } else {
    const item = await prisma.feedbackSubmission.findFirst({
      where: { projectId, id: input.seenSubmissionId },
      select: { createdAt: true },
    })
    if (!item) throw new HTTPException(404, { message: "Feedback not found" })
    const seenAt = item.createdAt
    await prisma.projectWorkspace.upsert({
      where,
      create: { projectId, seenAt },
      update: {},
    })
    await prisma.projectWorkspace.updateMany({
      where: { projectId, OR: [{ seenAt: null }, { seenAt: { lt: seenAt } }] },
      data: { seenAt },
    })
  }
  return c.json({ projectId })
})

projectsRouter.patch("/:projectId", async (c) => {
  const where = { id: c.req.param("projectId"), ownerId: c.get("auth").userId }
  const data = projectMetadataSchema.parse(await c.req.json())
  const result = await prisma.project.updateMany({ where, data })
  if (!result.count)
    throw new HTTPException(404, { message: "Project not found" })
  return c.body(null, 204)
})

projectsRouter.get("/:projectId", async (c) => {
  const auth = c.get("auth")
  const projectId = c.req.param("projectId")

  const project = await assertProjectOwner(projectId, auth.userId)

  return c.json(project)
})

projectsRouter.get("/:projectId/feedback", async (c) => {
  const auth = c.get("auth")
  const projectId = c.req.param("projectId")

  const project = await prisma.project.findFirst({
    where: {
      id: projectId,
      ownerId: auth.userId,
    },
    select: {
      id: true,
      title: true,
      feedback: {
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          data: true,
          createdAt: true,
        },
      },
    },
  })

  if (!project) {
    throw new HTTPException(404, { message: "Project not found" })
  }

  return c.json(project)
})

projectsRouter.put("/:projectId", async (c) => {
  const auth = c.get("auth")
  const projectId = c.req.param("projectId")
  const body = await c.req.json()
  const payload = projectSchema.parse(body)

  const prior = await assertProjectOwner(projectId, auth.userId)
  await checkAccess(auth.userId, payload.content, prior.content)
  const project = await prisma.project.update({
    where: { id: projectId },
    data: {
      title: payload.title,
      description: payload.description,
      content: payload.content,
    },
  })

  return c.json(project)
})

projectsRouter.delete("/:projectId", async (c) => {
  const auth = c.get("auth")
  const projectId = c.req.param("projectId")

  await assertProjectOwner(projectId, auth.userId)

  const project = await prisma.project.delete({
    where: { id: projectId },
  })

  return c.json(project)
})

projectsRouter.patch("/:projectId/publish", async (c) => {
  const auth = c.get("auth")
  const projectId = c.req.param("projectId")
  const body = await c.req.json()
  const payload = publishSchema.parse(body)

  await assertProjectOwner(projectId, auth.userId)

  const project = await prisma.project.update({
    where: { id: projectId },
    data: {
      isPublished: payload.isPublished,
    },
  })

  return c.json(project)
})
