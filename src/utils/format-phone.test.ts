import { describe, expect, it } from "vitest";

import { formatPhone } from "./format-phone";

describe("formatPhone", () => {
  it("formata celular (11 dígitos) progressivamente", () => {
    expect(formatPhone("14")).toBe("14");
    expect(formatPhone("149")).toBe("(14) 9");
    expect(formatPhone("14999999999")).toBe("(14) 99999-9999");
  });

  it("formata fixo (10 dígitos)", () => {
    expect(formatPhone("1433334444")).toBe("(14) 3333-4444");
  });

  it("ignora caracteres não numéricos na entrada", () => {
    expect(formatPhone("(14) 99999-9999")).toBe("(14) 99999-9999");
  });

  it("limita a 11 dígitos", () => {
    expect(formatPhone("149999999991234")).toBe("(14) 99999-9999");
  });
});
