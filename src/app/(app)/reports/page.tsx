import { BackButton } from "@/components/back-button";
import { PrintButton } from "@/components/print-button";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { StatCard } from "@/front/finance/StatCard";
import type { getFinancialSummary } from "@/api/features/finance/finance.repository";
import type {
  getExpensesInRange,
  getSalesByPaymentMethod,
  getSalesByProduct,
} from "@/api/features/reports/reports.repository";
import { executeGraphQL } from "@/api/graphql/execute";
import { requirePermission } from "@/api/lib/require-permission";
import { getCurrentMonthRange } from "@/utils/date-range";
import { formatCurrency } from "@/utils/format-currency";

export const dynamic = "force-dynamic";

type ReportsPageProps = {
  searchParams: Promise<{ start?: string; end?: string }>;
};

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("pt-BR", { timeZone: "UTC" });
}

const REPORTS_PAGE_QUERY = /* GraphQL */ `
  query ReportsPageData($start: String!, $end: String!) {
    financialSummary(startDate: $start, endDate: $end) {
      revenue
      cogs
      grossProfit
      expensesTotal
      netProfit
      cardFeesTotal
      unknownCostItemsCount
      unknownCostRevenue
    }
    salesByProduct(startDate: $start, endDate: $end) {
      productId
      productName
      quantity
      revenue
    }
    salesByPaymentMethod(startDate: $start, endDate: $end) {
      paymentMethodId
      paymentMethodName
      quantity
      total
    }
    expensesInRange(startDate: $start, endDate: $end) {
      id
      description
      amount
      expenseDate
      active
    }
  }
`;

type ReportsPageQueryResult = {
  financialSummary: Awaited<ReturnType<typeof getFinancialSummary>>;
  salesByProduct: Awaited<ReturnType<typeof getSalesByProduct>>;
  salesByPaymentMethod: Awaited<ReturnType<typeof getSalesByPaymentMethod>>;
  expensesInRange: Awaited<ReturnType<typeof getExpensesInRange>>;
};

export default async function ReportsPage({ searchParams }: ReportsPageProps) {
  await requirePermission("view_financial");
  const { start: startParam, end: endParam } = await searchParams;
  const defaultRange = getCurrentMonthRange();
  const start = startParam || defaultRange.start;
  const end = endParam || defaultRange.end;

  const {
    financialSummary: summary,
    salesByProduct,
    salesByPaymentMethod,
    expensesInRange: periodExpenses,
  } = await executeGraphQL<ReportsPageQueryResult>(REPORTS_PAGE_QUERY, { start, end });

  return (
    <div className="flex flex-col gap-8 p-8">
      <div className="flex items-center justify-between print:hidden">
        <div className="flex items-center gap-2">
          <BackButton />
          <h1 className="text-2xl font-semibold">Relatórios</h1>
        </div>
        <PrintButton />
      </div>

      <form method="GET" className="flex flex-wrap items-end gap-2 print:hidden">
        <div className="flex flex-col gap-2">
          <Label htmlFor="start">De</Label>
          <Input id="start" name="start" type="date" defaultValue={start} />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="end">Até</Label>
          <Input id="end" name="end" type="date" defaultValue={end} />
        </div>
        <Button type="submit" variant="outline">
          Gerar relatório
        </Button>
      </form>

      <div className="hidden flex-col gap-1 print:flex">
        <h1 className="text-xl font-semibold">Paulinho do Gás — Relatório</h1>
        <p className="text-sm text-muted-foreground">
          Período: {formatDate(start)} a {formatDate(end)}
        </p>
      </div>

      <div className="flex flex-col gap-3">
        <h2 className="text-lg font-medium">Resumo financeiro</h2>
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
            {formatCurrency(summary.unknownCostRevenue)} em faturamento) não entraram no cálculo
            de lucro bruto.
          </p>
        )}
      </div>

      <div className="flex flex-col gap-3">
        <h2 className="text-lg font-medium">Vendas por produto</h2>
        {salesByProduct.length === 0 ? (
          <p className="text-sm text-muted-foreground">Nenhuma venda no período.</p>
        ) : (
          <Card className="p-4 shadow-sm">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Produto</TableHead>
                  <TableHead>Quantidade</TableHead>
                  <TableHead>Receita</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {salesByProduct.map((row) => (
                  <TableRow key={row.productId}>
                    <TableCell className="font-medium">{row.productName}</TableCell>
                    <TableCell>{row.quantity}</TableCell>
                    <TableCell>{formatCurrency(row.revenue)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        )}
      </div>

      <div className="flex flex-col gap-3">
        <h2 className="text-lg font-medium">Vendas por forma de pagamento</h2>
        {salesByPaymentMethod.length === 0 ? (
          <p className="text-sm text-muted-foreground">Nenhuma venda no período.</p>
        ) : (
          <Card className="p-4 shadow-sm">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Forma de pagamento</TableHead>
                  <TableHead>Unidades vendidas</TableHead>
                  <TableHead>Total recebido</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {salesByPaymentMethod.map((row) => (
                  <TableRow key={row.paymentMethodId}>
                    <TableCell className="font-medium">{row.paymentMethodName}</TableCell>
                    <TableCell>{row.quantity}</TableCell>
                    <TableCell>{formatCurrency(row.total)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        )}
      </div>

      <div className="flex flex-col gap-3">
        <h2 className="text-lg font-medium">Despesas do período</h2>
        {periodExpenses.length === 0 ? (
          <p className="text-sm text-muted-foreground">Nenhuma despesa no período.</p>
        ) : (
          <Card className="p-4 shadow-sm">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Data</TableHead>
                  <TableHead>Descrição</TableHead>
                  <TableHead>Valor</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {periodExpenses.map((expense) => (
                  <TableRow key={expense.id}>
                    <TableCell>
                      {new Date(expense.expenseDate).toLocaleDateString("pt-BR", {
                        timeZone: "UTC",
                      })}
                    </TableCell>
                    <TableCell className="font-medium">{expense.description}</TableCell>
                    <TableCell>{formatCurrency(expense.amount)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        )}
      </div>
    </div>
  );
}
