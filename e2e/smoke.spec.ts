import { test, expect } from "@playwright/test";

test("home page renders", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await expect(page.locator("h1").first()).toBeVisible();
  expect(errors).toEqual([]);
});

test("shop lists products and a product page opens", async ({ page }) => {
  await page.goto("/shop");
  const first = page.locator('a[href^="/product/"]').first();
  await expect(first).toBeVisible();
  await first.click();
  await expect(page).toHaveURL(/\/product\//);
  await expect(page.locator("h1").first()).toBeVisible();
});

test("browse → add to cart → cart → checkout form", async ({ page }) => {
  // A deals/shop product that is purchasable (not coming soon / price on request).
  await page.goto("/shop");
  const links = await page
    .locator('a[href^="/product/"]')
    .evaluateAll((els) => [...new Set(els.map((e) => (e as HTMLAnchorElement).getAttribute("href")!))]);
  let added = false;
  for (const href of links.slice(0, 15)) {
    await page.goto(href);
    const add = page.getByRole("button", { name: "Add to Cart" }).first();
    if ((await add.isVisible()) && (await add.isEnabled())) {
      await add.click();
      added = true;
      break;
    }
  }
  expect(added, "found a purchasable product").toBe(true);

  await page.goto("/cart");
  await expect(page.getByRole("heading", { name: "Your cart" })).toBeVisible();
  await expect(page.getByText("Your cart is empty")).toHaveCount(0);
  await expect(page.getByText("Order summary")).toBeVisible();

  await page.getByRole("link", { name: "Proceed to checkout" }).click();
  await expect(page).toHaveURL(/\/checkout/);
  await expect(page.locator("form").first()).toBeVisible();

  // Step 1: customer (scoped to the checkout form; the footer has its own email field)
  const form = page.locator("form").filter({ hasText: "Customer information" });
  await form.getByLabel(/Email address/).fill("test@example.com");
  await form.getByLabel(/Full name/).fill("Test Customer");
  await form.getByLabel(/Phone number/).fill("08031234567");
  await form.getByRole("button", { name: "Continue" }).click();

  // Step 2: delivery method → showroom pickup skips the address step
  await expect(page.getByRole("heading", { name: "How would you like to get your order?" })).toBeVisible();
  await page.getByRole("radio", { name: /Pick up at our showroom/ }).check();
  await page.getByRole("button", { name: "Continue to payment" }).click();

  // Step 4: review & pay (nothing is submitted, so no payment/network side effects)
  await expect(page.getByRole("heading", { name: "Review & pay" })).toBeVisible();
  await expect(page.getByText("Pay now with Paystack")).toBeVisible();
  await expect(page.getByText("Pay at our showroom")).toBeVisible();
  await expect(page.getByRole("complementary", { name: "Order summary" })).toBeVisible();
});

test("unauthenticated /admin redirects to login", async ({ page }) => {
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/auth\/login/);
});

test("robots and sitemap respond", async ({ request }) => {
  for (const path of ["/robots.txt", "/sitemap.xml"]) {
    const res = await request.get(path);
    expect(res.ok(), path).toBe(true);
  }
});

test("paystack webhook rejects unsigned requests", async ({ request }) => {
  const res = await request.post("/api/paystack/webhook", { data: { event: "charge.success", data: { reference: "x" } } });
  expect([400, 401, 500]).toContain(res.status());
  expect(res.status()).not.toBe(200);
});
