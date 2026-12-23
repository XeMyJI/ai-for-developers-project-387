import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router";
import { AppRoutes } from "../App.tsx";

describe("страница выбора типа встречи", () => {
  it("на маршруте /book показывает часовой пояс Europe/Moscow", () => {
    const html = renderToStaticMarkup(
      <MemoryRouter initialEntries={["/book"]}>
        <AppRoutes />
      </MemoryRouter>,
    );

    assert.match(html, /Часовой пояс: Europe\/Moscow/);
  });
});
