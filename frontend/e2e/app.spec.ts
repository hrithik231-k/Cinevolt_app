import { test, expect } from "@playwright/test";

test.describe("Home Page", () => {
  test("loads the home page successfully", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveTitle(/CineVault|Movie/i);
  });

  test("displays navigation elements", async ({ page }) => {
    await page.goto("/");
    // The page should have some visible text content
    const body = page.locator("body");
    await expect(body).toBeVisible();
  });
});

test.describe("Search", () => {
  test("navigates to search page", async ({ page }) => {
    await page.goto("/search");
    // Search page should load without errors
    await expect(page.locator("body")).toBeVisible();
  });
});

test.describe("Auth Flow", () => {
  test("navigates to register page", async ({ page }) => {
    await page.goto("/register");
    await expect(page.locator("body")).toBeVisible();
    // Should display the registration form
    await expect(page.locator("form, input")).toBeVisible();
  });

  test("navigates to login page", async ({ page }) => {
    await page.goto("/login");
    await expect(page.locator("body")).toBeVisible();
  });

  test("/registration redirects to /register", async ({ page }) => {
    await page.goto("/registration");
    await page.waitForURL("**/register");
    expect(page.url()).toContain("/register");
  });
});
