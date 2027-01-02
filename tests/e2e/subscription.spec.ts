import { test, expect } from "@playwright/test"
import {
  apiBaseURL,
  createAuthenticatedApi,
  createProject,
  defaultProjectContent,
} from "../playwright/test-data"

test("free accounts preview Pro without changing the saved project", async ({
  page,
  request,
}) => {
  const base = apiBaseURL + "/api"
  expect((await request.get(base + "/billing")).status()).toBe(401)
  const { api } = await createAuthenticatedApi(page.request)
  const plan = await (await api.get(base + "/billing")).json()
  expect(plan.active).toBe(false)
  const project = await createProject(api, { title: "Free project" })
  const input = defaultProjectContent()
  input.page["node-text-1"].type.resolvedName = "PricingBlock"
  const data = { title: "Unauthorized", content: input }
  expect((await api.post(base + "/projects", { data })).status()).toBe(403)
  expect(
    (await api.put(base + "/projects/" + project.id, { data })).status()
  ).toBe(403)
  expect(
    (await (await api.get(base + "/projects/" + project.id)).json()).content
  ).toEqual(project.content)
  await page.goto("/")
  await page.getByRole("button", { name: "Templates", exact: true }).click()
  await page
    .getByRole("button", { name: "Use template · Consulting studio" })
    .click()
  await expect(page.getByText("₽499 per month")).toBeVisible()
  await expect(page).toHaveURL(/\/$/)
  await page.goto("/projects/" + project.id)
  const card = page.locator('[data-preset="pricing"]')
  await card.click()
  await expect(page.getByText("₽499 per month")).toBeVisible()
  await page.keyboard.press("Escape")
  await expect(
    page.locator("[data-canvas-stage] [data-library-block=PricingBlock]")
  ).toHaveCount(0)
  await page.getByRole("tab", { name: "Sections" }).click()
  await page.getByRole("button", { name: "Insert · Client stories" }).click()
  await expect(page.getByText("₽499 per month")).toBeVisible()
})
