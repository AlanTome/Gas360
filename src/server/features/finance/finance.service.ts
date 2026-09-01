export type SaleItemForSummary = {
  quantity: number;
  unitPrice: string;
  unitCostAtSale: string | null;
};

export type SalesSummary = {
  revenue: number;
  knownCostRevenue: number;
  unknownCostRevenue: number;
  unknownCostItemsCount: number;
  cogs: number;
  grossProfit: number;
};

export function summarizeSaleItems(items: SaleItemForSummary[]): SalesSummary {
  let revenue = 0;
  let knownCostRevenue = 0;
  let cogs = 0;
  let unknownCostRevenue = 0;
  let unknownCostItemsCount = 0;

  for (const item of items) {
    const lineRevenue = Number(item.unitPrice) * item.quantity;
    revenue += lineRevenue;

    if (item.unitCostAtSale !== null) {
      knownCostRevenue += lineRevenue;
      cogs += Number(item.unitCostAtSale) * item.quantity;
    } else {
      unknownCostRevenue += lineRevenue;
      unknownCostItemsCount += 1;
    }
  }

  return {
    revenue,
    knownCostRevenue,
    unknownCostRevenue,
    unknownCostItemsCount,
    cogs,
    grossProfit: knownCostRevenue - cogs,
  };
}

export function calculateNetProfit(grossProfit: number, expensesTotal: number): number {
  return grossProfit - expensesTotal;
}
