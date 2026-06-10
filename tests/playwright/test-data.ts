import { expect, type APIRequestContext } from "@playwright/test"

export const apiBaseURL = process.env.API_BASE_URL ?? "http://localhost:3101"
export const webBaseURL = process.env.WEB_BASE_URL ?? "http://localhost:3100"
export const testPassword = "SeecraftTest123!"

type ProjectPayload = {
  title: string
  description?: string
  content?: Record<string, unknown>
}

type ProjectResponse = {
  id: string
  title: string
  description: string | null
  isPublished: boolean
  content: Record<string, unknown>
}

export function uniqueTestId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

export function testEmail(
  prefix: "seecraft.test" | "seecraft.e2e" | "seecraft.form"
) {
  return `${prefix}.${uniqueTestId()}@example.com`
}

export function defaultProjectContent(
  text = "Start editing your landing page"
) {
  return {
    version: 2,
    page: {
      ROOT: {
        type: { resolvedName: "Canvas" },
        isCanvas: true,
        props: { padding: 32 },
        displayName: "Canvas",
        custom: {},
        hidden: false,
        nodes: ["node-text-1", "node-button-1"],
        linkedNodes: {},
      },
      "node-text-1": {
        type: { resolvedName: "TextBlock" },
        isCanvas: false,
        props: { text, fontSize: 32, color: "var(--foreground)" },
        displayName: "Text",
        custom: {},
        hidden: false,
        parent: "ROOT",
        nodes: [],
        linkedNodes: {},
      },
      "node-button-1": {
        type: { resolvedName: "ButtonBlock" },
        isCanvas: false,
        props: { text: "Call to action", variant: "default" },
        displayName: "Button",
        custom: {},
        hidden: false,
        parent: "ROOT",
        nodes: [],
        linkedNodes: {},
      },
    },
    logic: { events: [] },
  }
}

export function formProjectContent() {
  return {
    version: 2,
    page: {
      ROOT: {
        type: { resolvedName: "Canvas" },
        isCanvas: true,
        props: { padding: 32 },
        displayName: "Canvas",
        custom: {},
        hidden: false,
        nodes: ["node-text-1", "node-form-1"],
        linkedNodes: {},
      },
      "node-text-1": {
        type: { resolvedName: "TextBlock" },
        isCanvas: false,
        props: {
          text: "Published form landing page",
          fontSize: 32,
          color: "var(--foreground)",
        },
        displayName: "Text",
        custom: {},
        hidden: false,
        parent: "ROOT",
        nodes: [],
        linkedNodes: {},
      },
      "node-form-1": {
        type: { resolvedName: "FormBlock" },
        isCanvas: true,
        props: { padding: 24, borderRadius: 24 },
        displayName: "Form",
        custom: {},
        hidden: false,
        parent: "ROOT",
        nodes: ["node-input-email", "node-input-message", "node-submit"],
        linkedNodes: {},
      },
      "node-input-email": {
        type: { resolvedName: "InputBlock" },
        isCanvas: false,
        props: { placeholder: "Your email", name: "email", borderRadius: 10 },
        displayName: "Input",
        custom: {},
        hidden: false,
        parent: "node-form-1",
        nodes: [],
        linkedNodes: {},
      },
      "node-input-message": {
        type: { resolvedName: "InputBlock" },
        isCanvas: false,
        props: { placeholder: "Message", name: "message", borderRadius: 10 },
        displayName: "Input",
        custom: {},
        hidden: false,
        parent: "node-form-1",
        nodes: [],
        linkedNodes: {},
      },
      "node-submit": {
        type: { resolvedName: "ButtonBlock" },
        isCanvas: false,
        props: { text: "Send feedback", variant: "default" },
        displayName: "Button",
        custom: {},
        hidden: false,
        parent: "node-form-1",
        nodes: [],
        linkedNodes: {},
      },
    },
    logic: { events: [] },
  }
}

export async function signUp(api: APIRequestContext, email: string) {
  const response = await api.post(`${apiBaseURL}/api/auth/sign-up/email`, {
    data: {
      email,
      password: testPassword,
      name: "SeeCraft Test User",
    },
  })

  expect(response.ok(), await response.text()).toBeTruthy()
}

export async function signIn(api: APIRequestContext, email: string) {
  const response = await api.post(`${apiBaseURL}/api/auth/sign-in/email`, {
    data: {
      email,
      password: testPassword,
    },
  })

  expect(response.ok(), await response.text()).toBeTruthy()
}

export async function createProject(
  api: APIRequestContext,
  payload: ProjectPayload
) {
  const response = await api.post(`${apiBaseURL}/api/projects`, {
    data: {
      title: payload.title,
      description: payload.description,
      content: payload.content ?? defaultProjectContent(),
    },
  })

  expect(response.status(), await response.text()).toBe(201)
  return (await response.json()) as ProjectResponse
}

export async function publishProject(
  api: APIRequestContext,
  projectId: string,
  isPublished: boolean
) {
  const response = await api.patch(
    `${apiBaseURL}/api/projects/${projectId}/publish`,
    {
      data: { isPublished },
    }
  )

  expect(response.ok(), await response.text()).toBeTruthy()
  return (await response.json()) as ProjectResponse
}

export async function createAuthenticatedApi(api: APIRequestContext) {
  const email = testEmail("seecraft.test")
  await signUp(api, email)
  return { api, email }
}
