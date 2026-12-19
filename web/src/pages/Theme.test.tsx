import "../browser-globals.ts";
import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { MemoryRouter } from "react-router";
import { AppRoutes } from "../App.tsx";

const themeButtonName = "Переключить тему";

let root: Root | undefined;
let host: HTMLDivElement | undefined;

function accessibleName(element: Element): string {
  const labelledBy = element.getAttribute("aria-labelledby");
  if (labelledBy) {
    return labelledBy
      .split(/\s+/)
      .map((id) => document.getElementById(id)?.textContent?.trim() ?? "")
      .join(" ")
      .trim();
  }

  const ariaLabel = element.getAttribute("aria-label")?.trim();
  if (ariaLabel) {
    return ariaLabel;
  }

  return (element.textContent ?? "").replace(/\s+/g, " ").trim();
}

function themeToggle(): HTMLButtonElement {
  const match = [...document.querySelectorAll("button")].find(
    (button) => accessibleName(button) === themeButtonName,
  );
  assert.ok(match instanceof HTMLButtonElement, "кнопка переключения темы");
  return match;
}

function pageTheme(): string {
  return document.documentElement.style.colorScheme;
}

async function openShell(path: string) {
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
  await act(async () => {
    root?.render(
      <MemoryRouter initialEntries={[path]}>
        <AppRoutes />
      </MemoryRouter>,
    );
  });
}

async function pressThemeToggle() {
  const button = themeToggle();
  await act(async () => {
    button.click();
  });
}

afterEach(async () => {
  await act(async () => {
    root?.unmount();
  });
  host?.remove();
  root = undefined;
  host = undefined;
  document.documentElement.style.colorScheme = "";
  document.body.replaceChildren();
});

describe("переключение темы оболочки", () => {
  it("на гостевом маршруте открывает тёмную тему и переключает её туда и обратно", async () => {
    await openShell("/");

    themeToggle();
    assert.equal(pageTheme(), "dark");

    await pressThemeToggle();
    assert.equal(pageTheme(), "light");

    await pressThemeToggle();
    assert.equal(pageTheme(), "dark");
  });

  it("на маршруте админки открывает тёмную тему и переключает её туда и обратно", async () => {
    await openShell("/admin");

    themeToggle();
    assert.equal(pageTheme(), "dark");

    await pressThemeToggle();
    assert.equal(pageTheme(), "light");

    await pressThemeToggle();
    assert.equal(pageTheme(), "dark");
  });
});
