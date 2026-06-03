import { createUploadthing } from "uploadthing/next"
import type { AnyFileRoute } from "uploadthing/types"

const f = createUploadthing()

export type OurFileRouter = {
  image: AnyFileRoute
  video: AnyFileRoute
}

export const ourFileRouter: OurFileRouter = {
  image: f({
    image: { maxFileSize: "8MB", maxFileCount: 1 },
  }).onUploadComplete(async ({ file }) => ({
    name: file.name,
    type: file.type,
    url: file.url,
  })),
  video: f({
    video: { maxFileSize: "128MB", maxFileCount: 1 },
  }).onUploadComplete(async ({ file }) => ({
    name: file.name,
    type: file.type,
    url: file.url,
  })),
}
