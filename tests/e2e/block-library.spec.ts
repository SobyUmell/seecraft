import { expect, test } from "@playwright/test"
import {
  apiBaseURL,
  createAuthenticatedApi,
  createProject,
  defaultProjectContent,
  formProjectContent,
  publishProject,
} from "../playwright/test-data"

test("search, insert, save and publish the library alongside existing blocks", async ({
  page,
}) => {
  const { api } = await createAuthenticatedApi(page.request)
  const project = await createProject(api, {
    title: "Library",
    content: defaultProjectContent(),
  })
  await page.goto("/projects/" + project.id)
  const library = page.getByRole("region", { name: "Block library" })
  await expect(library).toBeVisible()
  const cards = library.locator("[data-preset]")
  await expect(cards).toHaveCount(21)
  await expect(library.locator('[data-access="free"]')).toHaveCount(19)
  const search = library.getByRole("searchbox")
  await search.fill("no match")
  await expect(cards).toHaveCount(0)
  await search.fill("badge")
  await expect(cards).toHaveCount(1)
  await cards.click()
  await search.fill("")
  for (const id of [
    "divider",
    "spacer",
    "icon",
    "link",
    "checkbox",
    "textarea",
    "dropdown",
    "radio",
    "accordion",
    "tabs",
  ]) {
    await library.locator('[data-preset="' + id + '"]').click()
  }
  const save = page.waitForResponse((r) => r.request().method() === "PUT")
  await page.getByRole("button", { name: "Save", exact: true }).click()
  expect((await save).ok()).toBeTruthy()
  const url = apiBaseURL + "/api/projects/" + project.id
  const saved = await (await api.get(url)).json()
  expect(saved.content.page.ROOT.nodes).toHaveLength(13)
  await page.reload()
  await expect(
    page.locator("[data-canvas-stage] [data-library-block]")
  ).toHaveCount(11)
  await expect(page.getByText("Start editing your landing page")).toBeVisible()
  await api.patch(url + "/publish", { data: { isPublished: true } })
  await page.goto("/preview/" + project.id)
  await expect(page.locator("[data-library-block]")).toHaveCount(11)
  await page.getByRole("checkbox").check()
  await page.getByRole("combobox").selectOption({ index: 1 })
  await page.getByRole("radio").last().check()
  await page.locator("summary").first().click()
  await expect(page.locator("details").first()).toHaveAttribute("open", "")
  await page.getByRole("tab").last().click()
  await expect(page.getByRole("tab").last()).toHaveAttribute(
    "aria-selected",
    "true"
  )
})

test("drag a badge, edit its label per breakpoint and publish both versions", async ({
  page,
}) => {
  const { api } = await createAuthenticatedApi(page.request)
  const project = await createProject(api, { title: "Responsive" })
  await page.goto("/projects/" + project.id)
  const stage = page.locator("[data-canvas-stage]")
  const library = page.getByRole("region", { name: "Block library" })
  await library.getByRole("combobox").selectOption("libraryBasic")
  await expect(library.locator("[data-preset]")).toHaveCount(6)
  await library
    .locator('[data-preset="badge"]')
    .dragTo(stage.getByText("Start editing your landing page"))
  const badge = stage.locator('[data-library-block="BadgeBlock"]')
  await expect(badge).toBeVisible()
  await badge.click({ position: { x: 10, y: 6 } })
  await page.getByRole("tab", { name: "Style" }).click()
  await page.getByLabel("Label", { exact: true }).fill("Desktop badge")
  await expect(badge).toHaveText("Desktop badge")
  await page.getByRole("button", { name: "Mobile", exact: true }).click()
  await page.getByLabel("Label", { exact: true }).fill("Mobile badge")
  await expect(badge).toHaveText("Mobile badge")
  const save = page.waitForResponse((r) => r.request().method() === "PUT")
  await page.getByRole("button", { name: "Save", exact: true }).click()
  expect((await save).ok()).toBeTruthy()
  await publishProject(api, project.id, true)
  await page.goto("/preview/" + project.id)
  const live = page.locator('[data-library-block="BadgeBlock"]')
  await expect(live).toHaveText("Desktop badge")
  await page.setViewportSize({ width: 390, height: 844 })
  await expect(live).toHaveText("Mobile badge")
})

test("new fields submit inside an existing saved form", async ({ page }) => {
  const { api } = await createAuthenticatedApi(page.request)
  const content = formProjectContent()
  const fields = [
    "CheckboxBlock",
    "TextareaBlock",
    "DropdownBlock",
    "RadioGroupBlock",
  ]
  for (const kind of fields) {
    content.page["node-form-1"].nodes.unshift(kind)
    Object.assign(content.page, {
      [kind]: {
        type: { resolvedName: kind },
        parent: "node-form-1",
        props: { name: kind, text: kind, options: "One\nTwo" },
      },
    })
  }
  const project = await createProject(api, { title: "Form page", content })
  await publishProject(api, project.id, true)
  await page.goto("/preview/" + project.id)
  await page.getByRole("checkbox").check()
  await page.getByRole("combobox").selectOption("Two")
  await page.getByRole("radio").first().check()
  await page.locator("textarea").fill("Test message")
  const sent = page.waitForResponse(
    (r) => r.url().endsWith("/feedback") && r.request().method() === "POST"
  )
  await page.getByRole("button", { name: "Send feedback" }).click()
  const result = await sent
  expect(result.status()).toBe(201)
  expect(result.request().postDataJSON().data).toMatchObject({
    CheckboxBlock: "yes",
    TextareaBlock: "Test message",
    DropdownBlock: "Two",
    RadioGroupBlock: "One",
  })
})

test.describe("Russian block library", () => {
  test.use({ locale: "ru-RU" })
  test("searches localized labels and edits tab content", async ({ page }) => {
    const { api } = await createAuthenticatedApi(page.request)
    const project = await createProject(api, { title: "Вкладки" })
    await page.goto("/projects/" + project.id)
    const library = page.getByRole("region", { name: "Библиотека блоков" })
    await library.getByRole("searchbox").fill("ВКЛАД")
    await library.getByRole("button", { name: "Вкладки" }).click()
    await page
      .locator('[data-library-block="TabsBlock"]')
      .click({ position: { x: 12, y: 10 } })
    await page.getByRole("tab", { name: "Стиль" }).click()
    await page.getByRole("button", { name: "Добавить элемент" }).click()
    await page.getByRole("textbox", { name: "Заголовок 3" }).fill("Часы работы")
    await page.getByLabel("Содержание 3").fill("Ежедневно с 10:00")
    const save = page.waitForResponse((r) => r.request().method() === "PUT")
    await page.getByRole("button", { name: "Сохранить", exact: true }).click()
    expect((await save).ok()).toBeTruthy()
    await publishProject(api, project.id, true)
    await page.goto("/preview/" + project.id)
    await page.getByRole("tab", { name: "Часы работы" }).click()
    await expect(page.getByText("Ежедневно с 10:00")).toBeVisible()
  })
})

test("only the hovered block preview changes, and the inspector leaves room for the canvas", async ({
  page,
}) => {
  const { api } = await createAuthenticatedApi(page.request)
  const project = await createProject(api, { title: "Inspector test" })
  await page.goto("/projects/" + project.id)
  const cards = page.locator("[data-preset]")
  await expect(cards.first()).toBeVisible()
  const backgrounds = () =>
    cards.evaluateAll((items) =>
      items.map(
        (item) => getComputedStyle(item.firstElementChild!).backgroundColor
      )
    )
  await page.mouse.move(1, 1)
  const initial = await backgrounds()
  await cards.first().hover()
  await expect.poll(async () => (await backgrounds())[0]).not.toBe(initial[0])
  await expect
    .poll(async () => (await backgrounds()).slice(1))
    .toEqual(initial.slice(1))
  const panel = page.locator('[data-slot="sidebar-container"]')
  const canvas = page.locator(".react-flow").first()
  const stage = await canvas.boundingBox()
  expect(stage!.x + stage!.width).toBeLessThanOrEqual(
    (await panel.boundingBox())!.x + 1
  )
  await page.setViewportSize({ width: 390, height: 844 })
  await expect(page.getByRole("button", { name: "Sign out" })).toBeInViewport({
    ratio: 1,
  })
  await expect(page.locator(".visual-node")).toBeInViewport({ ratio: 0.99 })
  await expect(
    page.getByRole("button", { name: "Publish", exact: true })
  ).toBeInViewport({ ratio: 1 })
  await expect(
    page.getByRole("button", { name: "Feedback", exact: true })
  ).toBeInViewport({ ratio: 1 })
  await page.locator('[data-slot="sidebar-trigger"]:visible').first().click()
  await expect(cards.first()).toBeVisible()
  await expect(page.getByRole("dialog")).toBeVisible()
})
