import Link from "next/link";

import { Button } from "@/components/ui/button";
import { StatCard } from "@/features/finance/StatCard";
import { getFinancialSummary } from "@/features/finance/queries";
import { getLowStockProducts } from "@/features/products/queries";
import { getSales } from "@/features/sales/queries";
import { getCurrentMonthRange } from "@/utils/date-range";
import { formatCurrency } from "@/utils/format-currency";

export const dynamic = "force-dynamic";

const LOW_STOCK_THRESHOLD = 5;

export default async function Home() {
  const { start, end } = getCurrentMonthRange();
  const [summary, lowStockProducts, sales] = await Promise.all([
    getFinancialSummary(start, end),
    getLowStockProducts(LOW_STOCK_THRESHOLD),
    getSales(),
  ]);
  const recentSales = sales.slice(0, 5);

  return (
    <div className="flex flex-col gap-8 p-8">
      <div className="flex flex-wrap items-center gap-3">
        <Button size="lg" nativeButton={false} render={<Link href="/sales/new">Nova venda</Link>} />
        <Button variant="outline" nativeButton={false} render={<Link href="/customers/new">Novo cliente</Link>} />
        <Button variant="outline" nativeButton={false} render={<Link href="/purchases/new">Nova compra</Link>} />
        <Button variant="outline" nativeButton={false} render={<Link href="/expenses/new">Nova despesa</Link>} />
      </div>

      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-medium">Resumo do mês</h2>
          <Link href="/finance" className="text-sm text-primary underline">
            Ver relatório completo
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          <StatCard label="Faturamento" value={formatCurrency(summary.revenue)} />
          <StatCard label="Lucro líquido" value={formatCurrency(summary.netProfit)} />
          <StatCard label="Despesas" value={formatCurrency(summary.expensesTotal)} />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-medium">Estoque baixo</h2>
            <Link href="/products" className="text-sm text-primary underline">
              Ver produtos
            </Link>
          </div>
          {lowStockProducts.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Nenhum produto com estoque abaixo de {LOW_STOCK_THRESHOLD} unidades.
            </p>
          ) : (
            <ul className="flex flex-col gap-2 rounded-lg border p-4">
              {lowStockProducts.map((product) => (
                <li key={product.id} className="flex items-center justify-between text-sm">
                  <span>{product.name}</span>
                  <span className="font-medium text-destructive">
                    {product.stock} {product.unit}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-medium">Últimas vendas</h2>
            <Link href="/sales" className="text-sm text-primary underline">
              Ver todas
            </Link>
          </div>
          {recentSales.length === 0 ? (
            <p className="text-sm text-muted-foreground">Nenhuma venda registrada ainda.</p>
          ) : (
            <ul className="flex flex-col gap-2 rounded-lg border p-4">
              {recentSales.map((sale) => (
                <li key={sale.id} className="flex items-center justify-between text-sm">
                  <span>
                    {new Date(sale.soldAt).toLocaleDateString("pt-BR", { timeZone: "UTC" })}
                    {sale.customerName ? ` — ${sale.customerName}` : ""}
                  </span>
                  <span className="font-medium">{formatCurrency(sale.totalAmount)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
