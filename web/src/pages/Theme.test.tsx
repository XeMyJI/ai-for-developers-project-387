import "../browser-globals.ts";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { afterEach, describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { MemoryRouter } from "react-router";
import { AppRoutes } from "../App.tsx";

const shippedCss = readFileSync(
  path.join(path.dirname(fileURLToPath(import.meta.url)), "../index.css"),
  "utf8",
);

const themeButtonName = "Переключить тему";
const darkLook = {
  background: "rgb(8, 9, 12)",
  color: "rgb(244, 244, 245)",
};
const lightLook = {
  background: "rgb(244, 244, 245)",
  color: "rgb(8, 9, 12)",
};

let root: Root | undefined;
let container: HTMLDivElement | undefined;

function themeToggle(): HTMLButtonElement {
  const match = document.querySelector(`button[aria-label="${themeButtonName}"]`);
  assert.ok(match instanceof HTMLButtonElement, "кнопка переключения темы");
  return match;
}

function pageLook() {
  const style = getComputedStyle(document.documentElement);
  return {
    background: style.backgroundColor,
    color: style.color,
  };
}

function loadShippedCss() {
  if (document.querySelector("style[data-shipped-css]")) {
    return;
  }

  const style = document.createElement("style");
  style.dataset.shippedCss = "";
  style.textContent = shippedCss;
  document.head.append(style);
}

async function openShell(route: string) {
  loadShippedCss();
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  await act(async () => {
    root?.render(
      <MemoryRouter initialEntries={[route]}>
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

async function expectToggleCycle(route: string) {
  await openShell(route);

  themeToggle();
  assert.deepEqual(pageLook(), darkLook);

  await pressThemeToggle();
  assert.deepEqual(pageLook(), lightLook);

  await pressThemeToggle();
  assert.deepEqual(pageLook(), darkLook);
}

afterEach(async () => {
  await act(async () => {
    root?.unmount();
  });
  container?.remove();
  root = undefined;
  container = undefined;
  delete document.documentElement.dataset.theme;
  document.documentElement.style.colorScheme = "";
  document.body.replaceChildren();
});

describe("переключение темы оболочки", () => {
  it("на гостевом маршруте открывает тёмную тему и переключает её туда и обратно", async () => {
    await expectToggleCycle("/");
  });

  it("на маршруте админки открывает тёмную тему и переключает её туда и обратно", async () => {
    await expectToggleCycle("/admin");
  });
});
