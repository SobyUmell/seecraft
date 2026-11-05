"use client"

import { UploadButton as BaseUploadButton } from "@uploadthing/react"
import type { MediaFileRouter } from "@/shared/api/uploadthing"

type UploadButtonProps<TEndpoint extends keyof MediaFileRouter> = Parameters<
  typeof BaseUploadButton<MediaFileRouter, TEndpoint>
>[0]

export function UploadButton<TEndpoint extends keyof MediaFileRouter>(
  props: UploadButtonProps<TEndpoint>
) {
  return BaseUploadButton<MediaFileRouter, TEndpoint>(props)
}
