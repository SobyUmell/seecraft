import { prisma } from "@repo/db"
import { Hono } from "hono"
import { HTTPException } from "hono/http-exception"
import { z } from "zod"
import { authMiddleware } from "../middleware/auth.js"
import type { AppBindings } from "../types.js"
import { templateContentSchema } from "./content-schema.js"

const title = z.string().trim().min(1)
const input = z.object({
  title,
  kind: z.enum(["page", "section"]),
  content: templateContentSchema,
})
const fields = { id: true, kind: true, title: true, content: true } as const
export const templatesRouter = new Hono<AppBindings>()
templatesRouter.use("*", authMiddleware)
templatesRouter.get("/", async (c) => {
  const templates = await prisma.savedTemplate.findMany({
    where: { ownerId: c.get("auth").userId },
    select: fields,
    orderBy: { updatedAt: "desc" },
  })
  return c.json({ templates })
})
templatesRouter.post("/", async (c) => {
  const data = input.parse(await c.req.json())
  const template = await prisma.savedTemplate.create({
    data: { ...data, ownerId: c.get("auth").userId },
    select: fields,
  })
  return c.json(template, 201)
})
templatesRouter.patch("/:id", async (c) => {
  const data = z.object({ title }).parse(await c.req.json())
  const result = await prisma.savedTemplate.updateMany({
    where: { id: c.req.param("id"), ownerId: c.get("auth").userId },
    data,
  })
  if (!result.count)
    throw new HTTPException(404, { message: "Template not found" })
  return c.json({ id: c.req.param("id") })
})
templatesRouter.delete("/:id", async (c) => {
  const result = await prisma.savedTemplate.deleteMany({
    where: { id: c.req.param("id"), ownerId: c.get("auth").userId },
  })
  if (!result.count)
    throw new HTTPException(404, { message: "Template not found" })
  return c.json({ id: c.req.param("id") })
})
