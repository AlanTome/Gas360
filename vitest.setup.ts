import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

// A limpeza automática do Testing Library depende de globals do Vitest
// (que não habilitamos), então precisa ser registrada explicitamente —
// sem isso, o DOM de um teste vaza para o próximo.
afterEach(() => {
  cleanup();
});

// jsdom não implementa ResizeObserver, usado pelos popups do Base UI
// (Sheet, Select, Combobox) para posicionamento.
if (typeof globalThis.ResizeObserver === "undefined") {
  globalThis.ResizeObserver = class ResizeObserver {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
}
