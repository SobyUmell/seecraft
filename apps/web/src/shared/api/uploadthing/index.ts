// Server-only entry: the upload route handler imports the router from here.
// Client code should only import the `MediaFileRouter` type.
export { mediaFileRouter, type MediaFileRouter } from "./file-router"
export {
  createMediaUploadResult,
  type UploadedMediaFile,
} from "./media-upload-result"
