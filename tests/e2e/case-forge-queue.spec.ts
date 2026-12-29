import { test, expect, type Page } from "@playwright/test";
import { STORAGE_KEY } from "../../src/features/prototype/storage";

async function choose(page: Page, name: string) {
  await page.goto("/#/auth/sign-in");
  await page.getByRole("button", { name: `Wejdź jako ${name}`, exact: true }).click();
}

test("first-contact queue completes the invite and the existing employer path still works", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.setViewportSize({ width: 1440, height: 1000 });
  await choose(page, "Karolina Wiśniewska");
  await page.getByRole("link", { name: "Kolejka", exact: true }).click();

  await expect(
    page.getByRole("heading", { level: 1, name: "Kolejka pierwszego kontaktu" }),
  ).toBeVisible();
  const summary = page.locator(".queue-summary");
  const summaryCards = summary.locator("> div");
  await expect(summaryCards.nth(0)).toContainText("45");
  await expect(summaryCards.nth(0)).toContainText("z deklaracją szukania pracy");
  await expect(summaryCards.nth(1)).toContainText("9");
  await expect(summaryCards.nth(1)).toContainText("14 dni lub więcej bez kontaktu");
  await expect(summaryCards.nth(2)).toContainText("36");
  await expect(summaryCards.nth(2)).toContainText("mniej niż 14 dni bez kontaktu");
  await expect(page.locator('section[aria-labelledby="queue-overdue-title"]')).toContainText(
    "Anna Kowalska",
  );
  await expect(
    page.locator('section[aria-labelledby="queue-overdue-title"] .queue-row'),
  ).toHaveCount(9);

  await page.getByRole("button", { name: "Zaproś teraz: Anna Kowalska", exact: true }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("Zaproszenie dla: Anna Kowalska");
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "Zaproś teraz: Anna Kowalska", exact: true }),
  ).toBeFocused();

  await page.getByRole("button", { name: "Zaproś teraz: Anna Kowalska", exact: true }).click();
  await dialog.getByRole("button", { name: "Wyślij zaproszenie", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Zaproszone w tym scenariuszu" })).toBeFocused();
  await expect(page.getByRole("status")).toContainText("Zapisano zaproszenie: Anna Kowalska");
  await expect(
    page.locator('section[aria-labelledby="queue-invited-title"] .queue-row'),
  ).toHaveCount(1);
  await expect(
    page.locator('section[aria-labelledby="queue-overdue-title"] .queue-row'),
  ).toHaveCount(8);

  await page.reload();
  await expect(page.getByRole("heading", { name: "Zaproszone w tym scenariuszu" })).toBeVisible();
  await expect(
    page.locator('section[aria-labelledby="queue-invited-title"] .queue-row'),
  ).toHaveCount(1);
  expect(
    await page.evaluate(
      (key) => JSON.parse(localStorage.getItem(key)!).queueInviteIds,
      STORAGE_KEY,
    ),
  ).toEqual(["queue-001"]);

  await page.getByRole("link", { name: "Przejdź do pełnej listy kandydatów", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Kandydaci" })).toBeVisible();
  await page.getByRole("link", { name: "Marek Nowak", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Marek Nowak");
  await expect(page.locator(".record-meta")).toContainText("AI Product Manager");
  await expect(page.locator(".record-stage")).toHaveText("Aplikacja wysłana");
  await page.getByRole("button", { name: "W przeglądzie", exact: true }).click();
  await expect(page.locator(".record-stage")).toHaveText("W przeglądzie");
  await page.reload();
  await expect(page.locator(".record-stage")).toHaveText("W przeglądzie");

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/#/app/kolejka");
  await expect(
    page.getByRole("heading", { level: 1, name: "Kolejka pierwszego kontaktu" }),
  ).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect(errors).toEqual([]);
});
