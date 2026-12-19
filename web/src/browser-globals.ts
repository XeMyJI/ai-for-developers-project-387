import { JSDOM } from "jsdom";

const browser = new JSDOM("<!doctype html><html><body></body></html>", {
  url: "http://localhost/",
  pretendToBeVisual: true,
});

function setGlobal(name: string, value: unknown) {
  Object.defineProperty(globalThis, name, {
    configurable: true,
    writable: true,
    value,
  });
}

setGlobal("window", browser.window);
setGlobal("document", browser.window.document);
setGlobal("navigator", browser.window.navigator);
setGlobal("HTMLElement", browser.window.HTMLElement);
setGlobal("HTMLButtonElement", browser.window.HTMLButtonElement);
setGlobal("HTMLAnchorElement", browser.window.HTMLAnchorElement);
setGlobal("SVGElement", browser.window.SVGElement);
setGlobal("Node", browser.window.Node);
setGlobal("DocumentFragment", browser.window.DocumentFragment);
setGlobal("MutationObserver", browser.window.MutationObserver);
setGlobal("getComputedStyle", browser.window.getComputedStyle.bind(browser.window));
setGlobal("requestAnimationFrame", (callback: FrameRequestCallback) =>
  browser.window.setTimeout(() => callback(Date.now()), 0),
);
setGlobal("cancelAnimationFrame", (handle: number) => {
  browser.window.clearTimeout(handle);
});
setGlobal("IS_REACT_ACT_ENVIRONMENT", true);

globalThis.fetch = async () =>
  new Response("[]", {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
