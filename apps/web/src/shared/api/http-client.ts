import { env } from "../config/env"

async function parseErrorMessage(response: Response): Promise<string> {
  try {
    const payload = (await response.clone().json()) as { message?: string }
    if (payload?.message) {
      return payload.message
    }
  } catch {
    // no-op, fallback to text below
  }

  try {
    const text = await response.text()
    if (text.trim()) {
      return text
    }
  } catch {
    // no-op, fallback to generic message
  }

  return `Request failed with status ${response.status}`
}

export async function customInstance<T>(
  path: string,
  options?: RequestInit
): Promise<T> {
  const response = await fetch(`${env.apiUrl}${path}`, {
    ...options,
    credentials: "include",
    headers: {
      ...(options?.headers ?? {}),
    },
  })

  if (!response.ok) {
    throw new Error(await parseErrorMessage(response))
  }

  const data = (await response.json()) as T extends { data: infer Data }
    ? Data
    : T
  return {
    data,
    status: response.status,
    headers: response.headers,
  } as T
}
