import { and, eq, gte, lte, sql } from "drizzle-orm";

import { db } from "@/server/db/client";
import { expenses, saleItems, salePayments, sales } from "@/server/db/schema";
import { formatMonthShortLabel, getMonthRange, shiftMonth } from "@/utils/date-range";

import { calculateNetProfit, summarizeSaleItems, type SalesSummary } from "./finance.service";

export type FinancialSummary = SalesSummary & {
  expensesTotal: number;
  netProfit: number;
  cardFeesTotal: number;
};

export async function getFinancialSummary(
  startDate: string,
  endDate: string,
): Promise<FinancialSummary> {
  const items = await db
    .select({
      quantity: saleItems.quantity,
      unitPrice: saleItems.unitPrice,
      unitCostAtSale: saleItems.unitCostAtSale,
    })
    .from(saleItems)
    .innerJoin(sales, eq(saleItems.saleId, sales.id))
    .where(
      and(eq(sales.status, "completed"), gte(sales.soldAt, startDate), lte(sales.soldAt, endDate)),
    );

  const summary = summarizeSaleItems(items);

  const [{ total: expensesTotalRaw }] = await db
    .select({ total: sql<string>`coalesce(sum(${expenses.amount}), 0)` })
    .from(expenses)
    .where(
      and(
        eq(expenses.active, true),
        gte(expenses.expenseDate, startDate),
        lte(expenses.expenseDate, endDate),
      ),
    );
  const expensesTotal = Number(expensesTotalRaw);

  const feeRows = await db
    .select({ feeAmount: salePayments.feeAmount })
    .from(salePayments)
    .innerJoin(sales, eq(salePayments.saleId, sales.id))
    .where(
      and(eq(sales.status, "completed"), gte(sales.soldAt, startDate), lte(sales.soldAt, endDate)),
    );
  const cardFeesTotal = feeRows.reduce((sum, row) => sum + (row.feeAmount ? Number(row.feeAmount) : 0), 0);

  return {
    ...summary,
    expensesTotal,
    netProfit: calculateNetProfit(summary.grossProfit, expensesTotal),
    cardFeesTotal,
  };
}

export type MonthlySummary = FinancialSummary & {
  year: number;
  month: number;
  label: string;
};

export async function getMonthlySummaries(
  monthsCount: number,
  referenceYear: number,
  referenceMonth: number,
): Promise<MonthlySummary[]> {
  const results: MonthlySummary[] = [];

  for (let i = monthsCount - 1; i >= 0; i--) {
    const { year, month } = shiftMonth(referenceYear, referenceMonth, -i);
    const { start, end } = getMonthRange(year, month);
    const summary = await getFinancialSummary(start, end);
    results.push({ ...summary, year, month, label: formatMonthShortLabel(year, month) });
  }

  return results;
}
