import { createUploadthing } from "uploadthing/next"
import type { AnyFileRoute } from "uploadthing/types"
import { createMediaUploadResult } from "./media-upload-result"

const f = createUploadthing()

export type MediaFileRouter = {
  image: AnyFileRoute
  video: AnyFileRoute
}

export const mediaFileRouter: MediaFileRouter = {
  image: f({
    image: { maxFileSize: "8MB", maxFileCount: 1 },
  }).onUploadComplete(async ({ file }) => createMediaUploadResult(file)),
  video: f({
    video: { maxFileSize: "128MB", maxFileCount: 1 },
  }).onUploadComplete(async ({ file }) => createMediaUploadResult(file)),
}
