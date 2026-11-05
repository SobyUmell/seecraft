export const routes = {
  home: () => "/",
  projectEditor: (projectId: string) => `/projects/${projectId}`,
  projectFeedback: (projectId: string) => `/projects/${projectId}/feedback`,
  publicPreview: (projectId: string) => `/preview/${projectId}`,
}

/** Absolute URL of a route, for sharing outside the app (copy link, new tab). */
export function getAbsoluteUrl(path: string) {
  if (typeof window === "undefined") {
    return path
  }

  return new URL(path, window.location.origin).toString()
}
