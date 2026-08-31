import { describe, expect, it } from "vitest";

import { formatCpf } from "./format-cpf";

describe("formatCpf", () => {
  it("formata progressivamente enquanto digita", () => {
    expect(formatCpf("5")).toBe("5");
    expect(formatCpf("519")).toBe("519");
    expect(formatCpf("5197")).toBe("519.7");
    expect(formatCpf("51977360")).toBe("519.773.60");
    expect(formatCpf("51977360890")).toBe("519.773.608-90");
  });

  it("ignora caracteres não numéricos na entrada", () => {
    expect(formatCpf("519.773.608-90")).toBe("519.773.608-90");
  });

  it("limita a 11 dígitos", () => {
    expect(formatCpf("519773608901234")).toBe("519.773.608-90");
  });
});
