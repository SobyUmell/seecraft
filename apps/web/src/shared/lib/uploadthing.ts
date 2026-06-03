"use client"

import { UploadButton as BaseUploadButton } from "@uploadthing/react"
import type { OurFileRouter } from "@/app/api/uploadthing/core"

type UploadButtonProps<TEndpoint extends keyof OurFileRouter> = Parameters<
  typeof BaseUploadButton<OurFileRouter, TEndpoint>
>[0]

export function UploadButton<TEndpoint extends keyof OurFileRouter>(
  props: UploadButtonProps<TEndpoint>
) {
  return BaseUploadButton<OurFileRouter, TEndpoint>(props)
}
