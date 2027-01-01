import { expect, test } from "@playwright/test"
import {
  apiBaseURL,
  createAuthenticatedApi,
  createProject,
  publishProject,
} from "../playwright/test-data"

test("account library copies sections and pages without modifying a published source", async ({
  page,
  request,
}) => {
  const { api } = await createAuthenticatedApi(page.request)
  const source = await createProject(api, { title: "Source" })
  await publishProject(api, source.id, true)
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true })
  const sections = page.getByRole("tab", { name: "Sections" })
  const hero = page
    .getByRole("tabpanel")
    .getByText("Identity for independent brands", {
      exact: true,
    })
  await page.goto("/projects/" + source.id)
  await sections.click()
  await button("Insert · Studio introduction").click()
  await expect(hero).toBeVisible()
  const dialog = page.getByRole("dialog")
  async function save(name: string) {
    await dialog.getByRole("textbox").fill(name)
    await dialog.getByRole("button", { name: "Save", exact: true }).click()
    await expect(dialog).toHaveCount(0)
  }
  await button("Save selection").click()
  await save("Personal hero")
  await expect(button("Insert · Personal hero")).toBeVisible()
  await button("Save page as template").click()
  await save("Personal page")
  const endpoint = apiBaseURL + "/api/templates"
  const { templates } = await (await api.get(endpoint)).json()
  expect(templates).toHaveLength(2)
  await createAuthenticatedApi(request)
  expect(await (await request.get(endpoint)).json()).toEqual({ templates: [] })
  const url = endpoint + "/" + templates[0].id
  expect(
    (await request.patch(url, { data: { title: "Other" } })).status()
  ).toBe(404)
  expect((await request.delete(url)).status()).toBe(404)
  const target = await createProject(api, { title: "Destination" })
  await page.goto("/projects/" + target.id)
  await sections.click()
  await button("Rename Personal hero").click()
  await save("Reusable")
  await button("Insert · Reusable").click()
  await button("Insert · Reusable").click()
  await expect(hero).toHaveCount(2)
  await button("Delete Reusable").click()
  await dialog.getByRole("button", { name: "Delete", exact: true }).click()
  await expect(button("Insert · Reusable")).toHaveCount(0)
  const saved = page.waitForResponse((r) => r.request().method() === "PUT")
  await button("Save").click()
  expect((await saved).ok()).toBeTruthy()
  await page.reload()
  await expect(hero).toHaveCount(2)
  await page.goto("/")
  await button("Templates").click()
  await button("Use template · Personal page").click()
  await page.waitForURL(/\/projects\/.+/)
  await expect(hero).toHaveCount(1)
  const project = async (id: string) =>
    (await api.get(apiBaseURL + "/api/projects/" + id)).json()
  const draft = await project(page.url().split("/").pop()!)
  expect(draft.isPublished).toBe(false)
  expect(draft.title).toBe("Personal page")
  expect((await project(source.id)).content).toEqual(source.content)
  await page.goto("/preview/" + source.id)
  await expect(page.getByText("Start editing your landing page")).toBeVisible()
  await expect(page.getByText("Identity for independent brands")).toHaveCount(0)
})

test("start from a ready-made page in an empty account", async ({ page }) => {
  await createAuthenticatedApi(page.request)
  await page.goto("/")
  await page.getByRole("button", { name: "Templates", exact: true }).click()
  await page
    .getByRole("button", { name: "Use template · Design studio" })
    .click()
  await page.waitForURL(/\/projects\/.+/)
  await expect(page.getByText("Identity for independent brands")).toBeVisible()
})
