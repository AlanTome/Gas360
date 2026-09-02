"use client";

import Link from "next/link";

import { BackButton } from "@/components/back-button";
import { Button } from "@/components/ui/button";
import { useGraphQLQuery } from "@/front/lib/use-graphql-query";
import {
  formatMonthLabel,
  formatMonthParam,
  getMonthRange,
  shiftMonth,
} from "@/utils/date-range";
import { formatCurrency } from "@/utils/format-currency";

import { MonthlyTrendChart } from "./MonthlyTrendChart";
import { MonthlyTrendTable, type MonthlyTrendMonth } from "./MonthlyTrendTable";
import { StatCard } from "./StatCard";

const TREND_MONTHS = 6;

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
  financialSummary: {
    revenue: number;
    cogs: number;
    grossProfit: number;
    expensesTotal: number;
    netProfit: number;
    cardFeesTotal: number;
    unknownCostItemsCount: number;
    unknownCostRevenue: number;
  };
  monthlySummaries: MonthlyTrendMonth[];
};

type FinancePageClientProps = {
  year: number;
  month: number;
};

export function FinancePageClient({ year, month }: FinancePageClientProps) {
  const { start, end } = getMonthRange(year, month);
  const { data } = useGraphQLQuery<FinancePageQueryResult>(FINANCE_PAGE_QUERY, {
    startDate: start,
    endDate: end,
    monthsCount: TREND_MONTHS,
    referenceYear: year,
    referenceMonth: month,
  });

  const previous = shiftMonth(year, month, -1);
  const next = shiftMonth(year, month, 1);

  const summary = data?.financialSummary;
  const trend = data?.monthlySummaries ?? [];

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
            nativeButton={false}
            render={<Link href={`/finance?month=${formatMonthParam(previous.year, previous.month)}`}>◀ Anterior</Link>}
          />
          <span className="min-w-36 text-center capitalize">{formatMonthLabel(year, month)}</span>
          <Button
            variant="outline"
            size="sm"
            nativeButton={false}
            render={<Link href={`/finance?month=${formatMonthParam(next.year, next.month)}`}>Próximo ▶</Link>}
          />
        </div>
      </div>

      {summary && (
        <>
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
        </>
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
