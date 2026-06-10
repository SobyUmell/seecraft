import { expect, test } from "@playwright/test"
import { testEmail, testPassword } from "../playwright/test-data"

test.describe.configure({ mode: "serial" })

test.describe("SeeCraft E2E tests", () => {
  let projectId = ""
  let ownerEmail = ""

  test("E2E-001 creates, edits, saves, publishes, and opens a project", async ({
    page,
  }) => {
    ownerEmail = testEmail("seecraft.e2e")

    await page.goto("/")
    await page.getByRole("button", { name: "Register" }).click()
    await page.getByLabel("Display name").fill("SeeCraft E2E User")
    await page.getByLabel("Email address").fill(ownerEmail)
    await page.getByRole("textbox", { name: "Password" }).fill(testPassword)
    await page.getByRole("button", { name: "Create account" }).click()

    await expect(page.getByRole("button", { name: "Sign out" })).toBeVisible()
    await page.getByRole("button", { name: "Create first project" }).click()
    await page.waitForURL(/\/projects\/[a-z0-9]+/i)
    projectId = page.url().split("/projects/")[1] ?? ""
    expect(projectId).not.toBe("")

    await expect(
      page.getByText("Start editing your landing page")
    ).toBeVisible()
    await page.getByRole("button", { name: "Form" }).click()
    await expect(page.getByPlaceholder("Your email")).toBeVisible()

    const saveResponse = page.waitForResponse(
      (response) =>
        response.url().includes(`/api/projects/${projectId}`) &&
        response.request().method() === "PUT"
    )
    await page.getByRole("button", { name: "Save" }).click()
    await expect((await saveResponse).ok()).toBeTruthy()

    const publishResponse = page.waitForResponse(
      (response) =>
        response.url().includes(`/api/projects/${projectId}/publish`) &&
        response.request().method() === "PATCH"
    )
    await page.getByRole("button", { name: "Publish" }).click()
    await expect((await publishResponse).ok()).toBeTruthy()
    await expect(page.getByRole("button", { name: "Live" })).toBeVisible()

    await page.goto(`/preview/${projectId}`)
    await expect(
      page.getByText("Start editing your landing page")
    ).toBeVisible()
    await expect(
      page.getByRole("button", { name: "Send feedback" })
    ).toBeVisible()
  })

  test("E2E-002 submits a form from the published page", async ({ page }) => {
    expect(projectId).not.toBe("")

    await page.goto(`/preview/${projectId}`)
    await page.getByPlaceholder("Your email").fill("seecraft.form@example.com")
    await page.getByPlaceholder("Message").fill("E2E feedback message")
    await page.getByRole("button", { name: "Send feedback" }).click()

    await expect(page.getByText("Feedback sent.")).toBeVisible()
  })

  test("E2E-003 shows submitted data in the owner dashboard", async ({
    page,
  }) => {
    expect(projectId).not.toBe("")
    expect(ownerEmail).not.toBe("")

    await page.goto(`/projects/${projectId}/feedback`)

    await page.getByLabel("Email address").fill(ownerEmail)
    await page.getByRole("textbox", { name: "Password" }).fill(testPassword)
    await page.getByRole("button", { name: "Sign in" }).click()

    await expect(
      page.getByRole("heading", { name: "Project Feedback" })
    ).toBeVisible()
    await expect(page.getByText("Total submissions")).toBeVisible()
    await expect(page.getByText("seecraft.form@example.com")).toBeVisible()
    await expect(page.getByText("E2E feedback message")).toBeVisible()
    await page.screenshot({
      path: "docs/vkr-testing-appendix/screenshots/dashboard-after-form-submit.png",
      fullPage: true,
    })
  })
})
