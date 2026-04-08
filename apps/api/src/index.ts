import "dotenv/config"
import { serve } from "@hono/node-server"
import { Hono } from "hono"
import { cors } from "hono/cors"
import { authRouter } from "./routes/auth.js"
import { publicProjectsRouter } from "./routes/public-projects.js"
import { projectsRouter } from "./routes/projects.js"

const app = new Hono()

app.use(
  "*",
  cors({
    origin: ["http://localhost:3000"],
    allowMethods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  })
)

app.get("/health", (c) => c.json({ status: "ok" }))
app.route("/api/auth", authRouter)
app.route("/api/public/projects", publicProjectsRouter)
app.route("/api/projects", projectsRouter)

const port = Number(process.env.API_PORT ?? 3001)

serve(
  {
    fetch: app.fetch,
    port,
  },
  (info) => {
    console.log(`Server is running on http://localhost:${info.port}`)
  }
)
