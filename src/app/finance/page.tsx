import { StatCard } from "@/features/finance/StatCard";
import { getFinancialSummary } from "@/features/finance/queries";
import { formatCurrency } from "@/utils/format-currency";
import { getCurrentMonthRange } from "@/utils/date-range";

export const dynamic = "force-dynamic";

export default async function FinancePage() {
  const { start, end } = getCurrentMonthRange();
  const summary = await getFinancialSummary(start, end);

  return (
    <div className="flex flex-col gap-6 p-8">
      <h1 className="text-2xl font-semibold">Resumo financeiro do mês</h1>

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
    </div>
  );
}
