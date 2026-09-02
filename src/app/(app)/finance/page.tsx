import Link from "next/link";

import { BackButton } from "@/components/back-button";
import { Button } from "@/components/ui/button";
import { MonthlyTrendChart } from "@/front/finance/MonthlyTrendChart";
import { MonthlyTrendTable } from "@/front/finance/MonthlyTrendTable";
import { StatCard } from "@/front/finance/StatCard";
import type { getFinancialSummary, getMonthlySummaries } from "@/api/features/finance/finance.repository";
import { executeGraphQL } from "@/api/graphql/execute";
import { requirePermission } from "@/api/lib/require-permission";
import {
  formatMonthLabel,
  formatMonthParam,
  getMonthRange,
  parseMonthParam,
  shiftMonth,
} from "@/utils/date-range";
import { formatCurrency } from "@/utils/format-currency";

export const dynamic = "force-dynamic";

const TREND_MONTHS = 6;

type FinancePageProps = {
  searchParams: Promise<{ month?: string }>;
};

const FINANCE_PAGE_QUERY = /* GraphQL */ `
  query FinancePageData($startDate: String!, $endDate: String!, $monthsCount: Int!, $referenceYear: Int!, $referenceMonth: Int!) {
    financialSummary(startDate: $startDate, endDate: $endDate) {
      revenue
      cogs
      grossProfit
      expensesTotal
      netProfit
      cardFeesTotal
      unknownCostItemsCount
      unknownCostRevenue
    }
    monthlySummaries(monthsCount: $monthsCount, referenceYear: $referenceYear, referenceMonth: $referenceMonth) {
      revenue
      netProfit
      year
      month
      label
    }
  }
`;

type FinancePageQueryResult = {
  financialSummary: Awaited<ReturnType<typeof getFinancialSummary>>;
  monthlySummaries: Awaited<ReturnType<typeof getMonthlySummaries>>;
};

export default async function FinancePage({ searchParams }: FinancePageProps) {
  await requirePermission("view_financial");
  const { month: monthParam } = await searchParams;
  const { year, month } = parseMonthParam(monthParam);
  const { start, end } = getMonthRange(year, month);

  const { financialSummary: summary, monthlySummaries: trend } = await executeGraphQL<FinancePageQueryResult>(
    FINANCE_PAGE_QUERY,
    { startDate: start, endDate: end, monthsCount: TREND_MONTHS, referenceYear: year, referenceMonth: month },
  );

  const previous = shiftMonth(year, month, -1);
  const next = shiftMonth(year, month, 1);

  return (
    <div className="flex flex-col gap-6 p-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <BackButton />
          <h1 className="text-2xl font-semibold">Resumo financeiro</h1>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            nativeButton={false} render={<Link href={`/finance?month=${formatMonthParam(previous.year, previous.month)}`}>◀ Anterior</Link>}
          />
          <span className="min-w-36 text-center capitalize">{formatMonthLabel(year, month)}</span>
          <Button
            variant="outline"
            size="sm"
            nativeButton={false} render={<Link href={`/finance?month=${formatMonthParam(next.year, next.month)}`}>Próximo ▶</Link>}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        <StatCard label="Faturamento" value={formatCurrency(summary.revenue)} />
        <StatCard label="Custo dos produtos vendidos" value={formatCurrency(summary.cogs)} />
        <StatCard label="Lucro bruto" value={formatCurrency(summary.grossProfit)} />
        <StatCard label="Despesas" value={formatCurrency(summary.expensesTotal)} />
        <StatCard label="Lucro líquido" value={formatCurrency(summary.netProfit)} />
        <StatCard label="Taxas de cartão" value={formatCurrency(summary.cardFeesTotal)} />
      </div>

      {summary.unknownCostItemsCount > 0 && (
        <p className="text-sm text-muted-foreground">
          {summary.unknownCostItemsCount} item(ns) de venda sem custo registrado (
          {formatCurrency(summary.unknownCostRevenue)} em faturamento) não entraram no cálculo de
          lucro bruto.
        </p>
      )}

      <div className="flex flex-col gap-3">
        <h2 className="text-lg font-medium">Evolução dos últimos {TREND_MONTHS} meses</h2>
        <MonthlyTrendChart
          data={trend.map((m) => ({ label: m.label, revenue: m.revenue, netProfit: m.netProfit }))}
        />
        <details>
          <summary className="cursor-pointer text-sm text-muted-foreground">Ver como tabela</summary>
          <div className="mt-3">
            <MonthlyTrendTable months={trend} />
          </div>
        </details>
      </div>
    </div>
  );
}
