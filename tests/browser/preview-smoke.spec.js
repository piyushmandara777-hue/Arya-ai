const { test, expect } = require("@playwright/test");

test.describe("ARYA Preview browser smoke checks", () => {
  test("Preview website loads and shows the sign-in screen", async ({ page }) => {
    const response = await page.goto("/", { waitUntil: "domcontentloaded" });
    expect(response, "The Preview website should return a document").not.toBeNull();
    expect(response.status()).toBeLessThan(400);

    await expect(page).toHaveTitle(/ARYA AI/i);
    await expect(page.locator("#authScreen")).toBeVisible();
    await expect(page.locator("#authEmail")).toBeVisible();
    await expect(page.locator("#authPassword")).toBeVisible();
    await expect(page.locator("#loginBtn")).toBeVisible();
    await expect(page.locator("#signupBtn")).toBeVisible();
  });

  test("empty sign-in is rejected with a visible validation message", async ({ page }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await page.locator("#loginBtn").click();
    await expect(page.locator("#authMessage")).toContainText("Email aur password dono bhariye.");
    await expect(page.locator("#authScreen")).toBeVisible();
  });

  test("chat controls exist and the sign-in card fits a mobile viewport", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto("/", { waitUntil: "domcontentloaded" });

    // The chat is intentionally behind authentication; this checks DOM presence only.
    await expect(page.locator("#messageInput")).toHaveCount(1);
    await expect(page.locator('button[aria-label="Send"]')).toHaveCount(1);

    const card = await page.locator("#authScreen .auth-box").boundingBox();
    expect(card).not.toBeNull();
    expect(card.x).toBeGreaterThanOrEqual(0);
    expect(card.x + card.width).toBeLessThanOrEqual(360);
  });
});
