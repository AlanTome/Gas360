import { describe, expect, it } from "vitest";

import { calculateNetProfit, summarizeSaleItems } from "./finance.service";

describe("summarizeSaleItems", () => {
  it("retorna tudo zerado para lista vazia", () => {
    const summary = summarizeSaleItems([]);
    expect(summary).toEqual({
      revenue: 0,
      knownCostRevenue: 0,
      unknownCostRevenue: 0,
      unknownCostItemsCount: 0,
      cogs: 0,
      grossProfit: 0,
    });
  });

  it("calcula faturamento, CPV e lucro bruto quando o custo é conhecido", () => {
    const summary = summarizeSaleItems([
      { quantity: 2, unitPrice: "120.00", unitCostAtSale: "85.00" },
      { quantity: 1, unitPrice: "180.00", unitCostAtSale: "130.00" },
    ]);

    expect(summary.revenue).toBe(420);
    expect(summary.cogs).toBe(300);
    expect(summary.grossProfit).toBe(120);
    expect(summary.unknownCostItemsCount).toBe(0);
  });

  it("exclui itens com custo desconhecido do CPV e do lucro bruto, mas conta no faturamento", () => {
    const summary = summarizeSaleItems([
      { quantity: 2, unitPrice: "120.00", unitCostAtSale: "85.00" },
      { quantity: 1, unitPrice: "200.00", unitCostAtSale: null },
    ]);

    expect(summary.revenue).toBe(440);
    expect(summary.knownCostRevenue).toBe(240);
    expect(summary.unknownCostRevenue).toBe(200);
    expect(summary.unknownCostItemsCount).toBe(1);
    expect(summary.cogs).toBe(170);
    expect(summary.grossProfit).toBe(70);
  });
});

describe("calculateNetProfit", () => {
  it("subtrai as despesas do lucro bruto", () => {
    expect(calculateNetProfit(1000, 300)).toBe(700);
  });

  it("pode resultar em prejuízo (número negativo)", () => {
    expect(calculateNetProfit(100, 300)).toBe(-200);
  });
});
