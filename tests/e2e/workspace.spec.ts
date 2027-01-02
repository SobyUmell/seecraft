import { test, expect } from "@playwright/test"
import {
  apiBaseURL,
  createAuthenticatedApi,
  createProject,
  defaultProjectContent,
  publishProject,
} from "../playwright/test-data"
import { starterLibrary } from "../../apps/web/src/entities/project/model/templates"
import { en } from "../../apps/web/src/shared/i18n/en"

test("workspace previews, favorites and feedback stay private and leave source projects intact", async ({
  page,
  request,
}) => {
  const { api } = await createAuthenticatedApi(page.request)
  const btn = (name: string) => page.getByRole("button", { name, exact: true })
  const endpoint = apiBaseURL + "/api/projects/"
  const source = await createProject(api, {
    title: "Portfolio",
    content: defaultProjectContent("Custom landing page"),
  })
  const before = await (await api.get(endpoint + source.id)).json()
  for (const item of starterLibrary(en).pages) {
    const p = await createProject(api, item)
    if (item.title === "Workshop") {
      await publishProject(api, p.id, true)
      expect(
        (
          await api.post(
            apiBaseURL + "/api/public/projects/" + p.id + "/feedback",
            { data: { data: { message: "Hello!" } } }
          )
        ).status()
      ).toBe(201)
    }
  }
  await page.goto("/")
  await expect(
    page.locator("[data-project-thumbnail]").getByText("Custom landing page")
  ).toBeVisible()
  await expect(page.locator("[data-project-thumbnail]")).toHaveCount(4)
  await btn("Add to favorites · Portfolio").click()
  await expect(btn("Remove from favorites · Portfolio")).toBeVisible()
  await page.reload()
  await btn("Favorites").click()
  await expect(page.getByRole("article")).toHaveCount(1)
  await expect(btn("Remove from favorites · Portfolio")).toBeVisible()
  expect(await (await api.get(endpoint + source.id)).json()).toEqual(before)
  await createAuthenticatedApi(request)
  expect(
    (await request.get(endpoint + source.id + "/thumbnail")).status()
  ).toBe(404)
  expect(
    (
      await request.patch(endpoint + source.id + "/workspace", {
        data: { favorite: false },
      })
    ).status()
  ).toBe(404)
  await btn("Projects").click()
  await btn("List view").click()
  await page.getByRole("searchbox").fill("portfolio")
  await expect(page.getByRole("row")).toHaveCount(2)
  await btn("Actions · Portfolio").click()
  await page.getByRole("menuitem", { name: "Edit" }).click()
  await page.getByLabel("Project name").fill("New portfolio")
  await btn("Save").click()
  await expect(btn("New portfolio")).toBeVisible()
  await btn("Grid view").click()
  await expect(
    page.locator("[data-project-thumbnail]").getByText("Custom landing page")
  ).toBeVisible()
  await btn("Feedback").click()
  const seen = page.waitForResponse(
    (r) => r.url().endsWith("/workspace") && r.request().method() === "PATCH"
  )
  await btn("Feedback · Workshop").click()
  expect((await seen).ok()).toBeTruthy()
  const { projects } = await (await api.get(endpoint + "summaries")).json()
  expect(projects).toContainEqual(
    expect.objectContaining({
      title: "Workshop",
      unread: false,
      feedbackCount: 1,
    })
  )
  expect((await (await api.get(endpoint + source.id)).json()).content).toEqual(
    source.content
  )
})

test("mobile workspace starts new drafts from sections", async ({ page }) => {
  await createAuthenticatedApi(page.request)
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto("/")
  await page.getByRole("button", { name: "Sections", exact: true }).click()
  await page
    .getByRole("button", { name: "Use section · Studio introduction" })
    .click()
  await page.waitForURL(/\/projects\/.+/)
  await expect(page.getByText("Identity for independent brands")).toBeVisible()
})

test("blank and starter shortcuts create separate projects", async ({
  page,
}) => {
  const { api } = await createAuthenticatedApi(page.request)
  await page.goto("/")
  await page.getByRole("button", { name: "Blank page" }).click()
  await page.waitForURL(/\/projects\/.+/)
  await expect(page.locator("[data-canvas-stage]")).toBeVisible()
  const id = page.url().split("/").pop()
  const blank = await (await api.get(apiBaseURL + "/api/projects/" + id)).json()
  expect(blank.content.page.ROOT.nodes).toEqual([])
  await page.goto("/")
  await page.getByRole("button", { name: "Design studio", exact: true }).click()
  await page.waitForURL(/\/projects\/.+/)
  await expect(page.getByText("Identity for independent brands")).toBeVisible()
  expect(page.url()).not.toContain(id!)
})
