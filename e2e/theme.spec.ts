import { expect, test, type Page } from "@playwright/test";

const darkLook = "rgb(8, 9, 12)";
const lightLook = "rgb(244, 244, 245)";

async function pageBackground(page: Page) {
  return page.locator("html").evaluate((element) => getComputedStyle(element).backgroundColor);
}

test("гость переключает тему и по-прежнему может открыть запись", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("button", { name: "Переключить тему" })).toBeVisible();
  expect(await pageBackground(page)).toBe(darkLook);

  await page.getByRole("button", { name: "Переключить тему" }).click();
  expect(await pageBackground(page)).toBe(lightLook);

  await page.getByRole("button", { name: "Переключить тему" }).click();
  expect(await pageBackground(page)).toBe(darkLook);

  await page.getByRole("navigation").getByRole("link", { name: "Записаться" }).click();
  await expect(page.getByRole("heading", { name: "Выберите тип встречи" })).toBeVisible();
});
