import "dotenv/config"
import { serve } from "@hono/node-server"
import { Hono } from "hono"
import { cors } from "hono/cors"
import { HTTPException } from "hono/http-exception"
import { ZodError } from "zod"
import { config } from "./config.js"
import { auth } from "./lib/auth.js"
import { publicProjectsRouter } from "./routes/public-projects.js"
import { projectsRouter } from "./routes/projects.js"
import { billingRouter } from "./routes/billing.js"
import { templatesRouter } from "./routes/templates.js"

const app = new Hono()

app.use(
  "*",
  cors({
    origin: config.trustedOrigins,
    allowMethods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowHeaders: ["Content-Type"],
    credentials: true,
  })
)

app.onError((error, c) => {
  if (error instanceof HTTPException) {
    return error.getResponse()
  }

  if (error instanceof ZodError || error instanceof SyntaxError) {
    // Invalid request body: a client error, not a server failure.
    return c.json({ message: "Invalid request body" }, 400)
  }

  console.error(error)
  return c.json({ message: "Internal Server Error" }, 500)
})

app.get("/health", (c) => c.json({ status: "ok" }))
app.on(["GET", "POST"], "/api/auth/*", (c) => auth.handler(c.req.raw))
app.route("/api/public/projects", publicProjectsRouter)
app.route("/api/projects", projectsRouter)
app.route("/api/templates", templatesRouter)
app.route("/api/billing", billingRouter)

serve(
  {
    fetch: app.fetch,
    port: config.apiPort,
  },
  (info) => {
    console.log(`Server is running on http://localhost:${info.port}`)
  }
)
