import { describe, expect, it } from "vitest";

import { formatMonthParam, parseMonthParam, shiftMonth } from "./date-range";

describe("shiftMonth", () => {
  it("avança um mês dentro do mesmo ano", () => {
    expect(shiftMonth(2026, 8, 1)).toEqual({ year: 2026, month: 9 });
  });

  it("volta um mês dentro do mesmo ano", () => {
    expect(shiftMonth(2026, 8, -1)).toEqual({ year: 2026, month: 7 });
  });

  it("vira o ano ao avançar de dezembro", () => {
    expect(shiftMonth(2026, 12, 1)).toEqual({ year: 2027, month: 1 });
  });

  it("vira o ano ao voltar de janeiro", () => {
    expect(shiftMonth(2026, 1, -1)).toEqual({ year: 2025, month: 12 });
  });
});

describe("parseMonthParam", () => {
  it("interpreta um parâmetro válido", () => {
    expect(parseMonthParam("2026-03")).toEqual({ year: 2026, month: 3 });
  });

  it("cai no mês atual quando o parâmetro está ausente", () => {
    const now = new Date();
    expect(parseMonthParam(undefined)).toEqual({
      year: now.getFullYear(),
      month: now.getMonth() + 1,
    });
  });

  it("cai no mês atual quando o parâmetro é inválido", () => {
    const now = new Date();
    expect(parseMonthParam("lixo")).toEqual({
      year: now.getFullYear(),
      month: now.getMonth() + 1,
    });
  });
});

describe("formatMonthParam", () => {
  it("formata com zero à esquerda no mês", () => {
    expect(formatMonthParam(2026, 3)).toBe("2026-03");
    expect(formatMonthParam(2026, 12)).toBe("2026-12");
  });
});
