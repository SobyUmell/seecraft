import { expect, test } from "@playwright/test"
import {
  apiBaseURL,
  createAuthenticatedApi,
  createProject,
  defaultProjectContent,
  formProjectContent,
  publishProject,
  signUp,
  testEmail,
  testPassword,
  uniqueTestId,
  webBaseURL,
} from "../playwright/test-data"

test.describe("SeeCraft functional tests", () => {
  test("FT-AUTH-001 registers a user through the registration form", async ({
    page,
  }) => {
    const email = testEmail("seecraft.test")

    await page.goto("/")
    await page.getByRole("button", { name: "Register" }).click()
    await page.getByLabel("Display name").fill("SeeCraft Test User")
    await page.getByLabel("Email address").fill(email)
    await page.getByRole("textbox", { name: "Password" }).fill(testPassword)
    await page.getByRole("button", { name: "Create account" }).click()

    await expect(page.getByRole("button", { name: "Sign out" })).toBeVisible()
    await expect(
      page.getByRole("button", { name: "Create first project" })
    ).toBeVisible()
  })

  test("FT-AUTH-002 signs in and shows the projects area", async ({
    page,
    request,
  }) => {
    const email = testEmail("seecraft.test")
    await signUp(request, email)

    await page.goto("/")
    await page.getByLabel("Email address").fill(email)
    await page.getByRole("textbox", { name: "Password" }).fill(testPassword)
    await page.getByRole("button", { name: "Sign in" }).click()

    await expect(page.getByRole("button", { name: "Sign out" })).toBeVisible()
    await expect(
      page.getByRole("button", { name: "Create first project" })
    ).toBeVisible()
  })

  test("FT-AUTH-003 keeps project access closed for invalid credentials", async ({
    page,
  }) => {
    await page.goto("/")
    await page
      .getByLabel("Email address")
      .fill("seecraft.test.invalid@example.com")
    await page
      .getByRole("textbox", { name: "Password" })
      .fill("WrongPassword123!")
    await page.getByRole("button", { name: "Sign in" }).click()

    await expect(page.getByRole("alert")).toBeVisible()
    await expect(page.getByRole("button", { name: "Sign out" })).toHaveCount(0)
  })

  test("FT-SEC-001 rejects protected project routes without authorization", async ({
    request,
  }) => {
    const listResponse = await request.get(`${apiBaseURL}/api/projects`)
    const detailsResponse = await request.get(
      `${apiBaseURL}/api/projects/not-authorized`
    )
    const feedbackResponse = await request.get(
      `${apiBaseURL}/api/projects/not-authorized/feedback`
    )

    expect(listResponse.status()).toBe(401)
    expect(detailsResponse.status()).toBe(401)
    expect(feedbackResponse.status()).toBe(401)
  })

  test("FT-PROJ-001 creates a project and shows it in the project list", async ({
    request,
  }) => {
    const { api } = await createAuthenticatedApi(request)
    const title = `Functional create ${uniqueTestId()}`

    const project = await createProject(api, { title })
    const listResponse = await api.get(`${apiBaseURL}/api/projects`)
    const list = (await listResponse.json()) as {
      projects: Array<{ title: string }>
    }

    expect(project.title).toBe(title)
    expect(list.projects.some((item) => item.title === title)).toBe(true)
  })

  test("FT-PROJ-002 returns projects for the current user", async ({
    request,
  }) => {
    const { api } = await createAuthenticatedApi(request)
    const title = `Functional list ${uniqueTestId()}`

    await createProject(api, { title })
    const response = await api.get(`${apiBaseURL}/api/projects`)
    const body = (await response.json()) as {
      projects: Array<{ title: string }>
    }

    expect(response.ok()).toBeTruthy()
    expect(body.projects.map((project) => project.title)).toContain(title)
  })

  test("FT-PROJ-003 opens a project by id", async ({ request }) => {
    const { api } = await createAuthenticatedApi(request)
    const project = await createProject(api, {
      title: `Functional open ${uniqueTestId()}`,
    })

    const response = await api.get(`${apiBaseURL}/api/projects/${project.id}`)
    const body = (await response.json()) as { id: string; title: string }

    expect(response.ok()).toBeTruthy()
    expect(body.id).toBe(project.id)
    expect(body.title).toBe(project.title)
  })

  test("FT-PROJ-004 saves project content changes", async ({ request }) => {
    const { api } = await createAuthenticatedApi(request)
    const project = await createProject(api, {
      title: `Functional save ${uniqueTestId()}`,
    })
    const updatedContent = defaultProjectContent("Updated by functional test")

    const response = await api.put(`${apiBaseURL}/api/projects/${project.id}`, {
      data: {
        title: project.title,
        description: "Updated description",
        content: updatedContent,
      },
    })
    const body = (await response.json()) as {
      description: string
      content: Record<string, unknown>
    }

    expect(response.ok()).toBeTruthy()
    expect(body.description).toBe("Updated description")
    expect(body.content).toEqual(updatedContent)
  })

  test("FT-PROJ-005 deletes a temporary project", async ({ request }) => {
    const { api } = await createAuthenticatedApi(request)
    const project = await createProject(api, {
      title: `Functional delete ${uniqueTestId()}`,
    })

    const deleteResponse = await api.delete(
      `${apiBaseURL}/api/projects/${project.id}`
    )
    const listResponse = await api.get(`${apiBaseURL}/api/projects`)
    const list = (await listResponse.json()) as {
      projects: Array<{ id: string }>
    }

    expect(deleteResponse.ok()).toBeTruthy()
    expect(list.projects.some((item) => item.id === project.id)).toBe(false)
  })

  test("FT-PUB-001 publishes a project and exposes a public page", async ({
    request,
  }) => {
    const { api } = await createAuthenticatedApi(request)
    const project = await createProject(api, {
      title: `Functional publish ${uniqueTestId()}`,
    })

    const published = await publishProject(api, project.id, true)
    const publicResponse = await api.get(
      `${apiBaseURL}/api/public/projects/${project.id}`
    )

    expect(published.isPublished).toBe(true)
    expect(publicResponse.ok()).toBeTruthy()
  })

  test("FT-PUB-002 unpublishes a project and closes the public page", async ({
    request,
  }) => {
    const { api } = await createAuthenticatedApi(request)
    const project = await createProject(api, {
      title: `Functional unpublish ${uniqueTestId()}`,
    })

    await publishProject(api, project.id, true)
    const unpublished = await publishProject(api, project.id, false)
    const publicResponse = await api.get(
      `${apiBaseURL}/api/public/projects/${project.id}`
    )

    expect(unpublished.isPublished).toBe(false)
    expect(publicResponse.status()).toBe(404)
  })

  test("FT-FORM-001 submits feedback from a published form", async ({
    request,
  }) => {
    const { api } = await createAuthenticatedApi(request)
    const project = await createProject(api, {
      title: `Functional form ${uniqueTestId()}`,
      content: formProjectContent(),
    })
    await publishProject(api, project.id, true)

    const response = await api.post(
      `${apiBaseURL}/api/public/projects/${project.id}/feedback`,
      {
        data: {
          data: {
            email: "seecraft.form@example.com",
            message: "Functional feedback",
          },
        },
      }
    )

    expect(response.status()).toBe(201)
  })

  test("FT-DASH-001 displays submitted feedback in the dashboard", async ({
    browser,
    request,
  }) => {
    const { api } = await createAuthenticatedApi(request)
    const project = await createProject(api, {
      title: `Functional dashboard ${uniqueTestId()}`,
      content: formProjectContent(),
    })
    await publishProject(api, project.id, true)
    const feedbackResponse = await api.post(
      `${apiBaseURL}/api/public/projects/${project.id}/feedback`,
      {
        data: {
          data: {
            email: "seecraft.form@example.com",
            message: "Dashboard feedback",
          },
        },
      }
    )
    expect(feedbackResponse.status()).toBe(201)

    const context = await browser.newContext({
      baseURL: webBaseURL,
      storageState: await api.storageState(),
    })
    const page = await context.newPage()

    await page.goto(`/projects/${project.id}/feedback`)

    await expect(
      page.getByRole("heading", { name: "Project Feedback" })
    ).toBeVisible()
    await expect(page.getByText("Total submissions")).toBeVisible()
    await expect(page.getByText("seecraft.form@example.com")).toBeVisible()
    await context.close()
  })
})

test("dashboard summaries and renaming preserve the saved page", async ({
  request,
}) => {
  const { api } = await createAuthenticatedApi(request)
  const project = await createProject(api, { title: "Before" })
  const base = apiBaseURL + "/api/projects"
  const list = await api.get(base + "/summaries")
  expect(list.status()).toBe(200)
  const { projects } = await list.json()
  expect(projects).toHaveLength(1)
  expect(projects[0]).not.toHaveProperty("content")
  const url = base + "/" + project.id
  const rename = await api.patch(url, { data: { title: "After", content: {} } })
  expect(rename.status()).toBe(204)
  expect(await (await api.get(url)).json()).toMatchObject({
    title: "After",
    content: project.content,
  })
})
