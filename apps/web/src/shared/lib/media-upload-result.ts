export type UploadedMediaFile = {
  name: string
  type?: string
  url: string
}

export function createMediaUploadResult(file: UploadedMediaFile) {
  return {
    name: file.name,
    type: file.type,
    url: file.url,
  }
}
