const { test, expect } = require("@playwright/test");

test("authenticated user can send a message and receive an ARYA reply", async ({ page }) => {
  const email = process.env.ARYA_TEST_EMAIL;
  const password = process.env.ARYA_TEST_PASSWORD;

  expect(email, "Set the ARYA_TEST_EMAIL GitHub Actions secret").toBeTruthy();
  expect(password, "Set the ARYA_TEST_PASSWORD GitHub Actions secret").toBeTruthy();

  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(page.locator("#authScreen")).toBeVisible();

  await page.locator("#authEmail").fill(email);
  await page.locator("#authPassword").fill(password);
  await page.locator("#loginBtn").click();

  await expect(page.locator("#authScreen")).toBeHidden({ timeout: 30_000 });
  await expect(page.locator("#messageInput")).toBeVisible({ timeout: 15_000 });

  const prompt = "Reply with a short greeting that includes this exact phrase: ARYA_BROWSER_TEST_OK";
  await page.locator("#messageInput").fill(prompt);
  await page.locator('button[aria-label="Send"]').click();

  const latestReply = page.locator(".message.bot .bubble").last();
  await expect(latestReply).not.toContainText("ARYA is processing your request", { timeout: 120_000 });
  await expect(latestReply).toContainText("ARYA_BROWSER_TEST_OK", { timeout: 120_000 });
});
