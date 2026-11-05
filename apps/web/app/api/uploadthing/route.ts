import { createRouteHandler } from "uploadthing/next"
import { mediaFileRouter } from "@/shared/api/uploadthing"

export const { GET, POST } = createRouteHandler({
  router: mediaFileRouter,
})
