import { and, eq, gte, lte, sql } from "drizzle-orm";

import { db } from "@/server/db/client";
import { sales } from "@/server/db/schema";
import { getFinancialSummary } from "@/server/features/finance/finance.repository";
import { formatDateParam, shiftDate } from "@/utils/date-range";

export type DaySummary = {
  date: string;
  revenue: number;
  netProfit: number;
  salesCount: number;
  averageTicket: number;
};

async function getDaySummary(dateStr: string): Promise<DaySummary> {
  const [financial, [{ count: salesCount }]] = await Promise.all([
    getFinancialSummary(dateStr, dateStr),
    db
      .select({ count: sql<number>`count(*)`.mapWith(Number) })
      .from(sales)
      .where(and(eq(sales.status, "completed"), eq(sales.soldAt, dateStr))),
  ]);

  return {
    date: dateStr,
    revenue: financial.revenue,
    netProfit: financial.netProfit,
    salesCount,
    averageTicket: salesCount > 0 ? financial.revenue / salesCount : 0,
  };
}

export async function getTodayVsYesterday(): Promise<{ today: DaySummary; yesterday: DaySummary }> {
  const todayStr = formatDateParam(new Date());
  const yesterdayStr = shiftDate(todayStr, -1);
  const [today, yesterday] = await Promise.all([
    getDaySummary(todayStr),
    getDaySummary(yesterdayStr),
  ]);
  return { today, yesterday };
}

export type DailyRevenuePoint = { date: string; revenue: number };

export async function getDailyRevenue(days: number): Promise<DailyRevenuePoint[]> {
  const todayStr = formatDateParam(new Date());
  const startStr = shiftDate(todayStr, -(days - 1));

  const rows = await db
    .select({
      date: sales.soldAt,
      revenue: sql<number>`sum(${sales.totalAmount})`.mapWith(Number),
    })
    .from(sales)
    .where(
      and(eq(sales.status, "completed"), gte(sales.soldAt, startStr), lte(sales.soldAt, todayStr)),
    )
    .groupBy(sales.soldAt);

  const byDate = new Map(rows.map((row) => [row.date, row.revenue]));
  const result: DailyRevenuePoint[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const date = shiftDate(todayStr, -i);
    result.push({ date, revenue: byDate.get(date) ?? 0 });
  }
  return result;
}

export function calculateTrendPercent(current: number, previous: number): number | null {
  if (previous === 0) return null;
  return ((current - previous) / Math.abs(previous)) * 100;
}
