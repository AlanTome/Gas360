import Link from "next/link";
import { CircleDollarSign, ShoppingBag, Tag, TrendingUp } from "lucide-react";

import { Button } from "@/components/ui/button";
import { getTodayVsYesterday, getDailyRevenue, calculateTrendPercent } from "@/api/features/dashboard/dashboard.repository";
import { DailyRevenueChart } from "@/front/dashboard/DailyRevenueChart";
import { ExpensesCard } from "@/front/dashboard/ExpensesCard";
import { LowStockCard } from "@/front/dashboard/LowStockCard";
import { PaymentMethodDonut } from "@/front/dashboard/PaymentMethodDonut";
import { QuickActionsCard } from "@/front/dashboard/QuickActionsCard";
import { RecentSalesCard } from "@/front/dashboard/RecentSalesCard";
import { StatCard } from "@/front/dashboard/StatCard";
import { TopProductsCard } from "@/front/dashboard/TopProductsCard";
import { getExpensesInRange, getSalesByPaymentMethod, getSalesByProduct } from "@/api/features/reports/reports.repository";
import { getUserPermissionKeys } from "@/api/features/permissions/permission.repository";
import { getLowStockProducts } from "@/api/features/products/product.repository";
import { getRecentSales } from "@/api/features/sales/sale.repository";
import { getSessionUserId } from "@/api/lib/session";
import { formatDateParam, getCurrentMonthRange, shiftDate } from "@/utils/date-range";
import { formatCurrency } from "@/utils/format-currency";

export const dynamic = "force-dynamic";

const LOW_STOCK_THRESHOLD = 5;

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Bom dia";
  if (hour < 18) return "Boa tarde";
  return "Boa noite";
}

export default async function Home() {
  const userId = await getSessionUserId();
  const permissionKeys = userId ? await getUserPermissionKeys(userId) : new Set();
  const canViewFinancial = permissionKeys.has("view_financial");

  const todayStr = formatDateParam(new Date());
  const sevenDaysAgoStr = shiftDate(todayStr, -6);
  const monthRange = getCurrentMonthRange();

  const [
    financialToday,
    dailyRevenue,
    todayPaymentBreakdown,
    lowStockProducts,
    topProducts,
    monthExpenses,
    recentSales,
  ] = await Promise.all([
    canViewFinancial ? getTodayVsYesterday() : null,
    canViewFinancial ? getDailyRevenue(7) : null,
    canViewFinancial ? getSalesByPaymentMethod(todayStr, todayStr) : null,
    getLowStockProducts(LOW_STOCK_THRESHOLD),
    getSalesByProduct(sevenDaysAgoStr, todayStr),
    getExpensesInRange(monthRange.start, monthRange.end),
    getRecentSales(5),
  ]);

  const chartData = (dailyRevenue ?? []).map((point) => ({
    label: new Date(`${point.date}T00:00:00`).toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
    }),
    revenue: point.revenue,
  }));

  const monthExpensesTotal = monthExpenses.reduce((sum, expense) => sum + Number(expense.amount), 0);

  return (
    <div className="flex flex-col gap-6 bg-background p-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">{getGreeting()}! 👋</h1>
          <p className="text-sm text-muted-foreground">Aqui está o resumo do seu negócio hoje.</p>
        </div>
        <Button
          size="lg"
          nativeButton={false}
          render={<Link href="/sales/new">+ Nova venda</Link>}
        />
      </div>

      {canViewFinancial && financialToday && (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard
            label="Faturamento hoje"
            value={formatCurrency(financialToday.today.revenue)}
            icon={CircleDollarSign}
            iconClassName="bg-[var(--chart-series-1)]"
            trendPercent={calculateTrendPercent(
              financialToday.today.revenue,
              financialToday.yesterday.revenue,
            )}
            helper="vs ontem"
          />
          <StatCard
            label="Lucro líquido hoje"
            value={formatCurrency(financialToday.today.netProfit)}
            icon={TrendingUp}
            iconClassName="bg-[var(--chart-series-3)]"
            trendPercent={calculateTrendPercent(
              financialToday.today.netProfit,
              financialToday.yesterday.netProfit,
            )}
            helper="vs ontem"
          />
          <StatCard
            label="Vendas hoje"
            value={String(financialToday.today.salesCount)}
            icon={ShoppingBag}
            iconClassName="bg-[var(--chart-series-4)]"
            trendPercent={calculateTrendPercent(
              financialToday.today.salesCount,
              financialToday.yesterday.salesCount,
            )}
            helper="vs ontem"
          />
          <StatCard
            label="Ticket médio"
            value={formatCurrency(financialToday.today.averageTicket)}
            icon={Tag}
            iconClassName="bg-[var(--chart-series-2)]"
            trendPercent={calculateTrendPercent(
              financialToday.today.averageTicket,
              financialToday.yesterday.averageTicket,
            )}
            helper="vs ontem"
          />
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        {canViewFinancial && todayPaymentBreakdown && (
          <div className="flex flex-col gap-6 lg:col-span-2">
            <div className="rounded-xl border bg-card p-4 shadow-sm">
              <div className="mb-2 flex items-center justify-between">
                <h2 className="text-sm font-semibold">Faturamento — últimos 7 dias</h2>
              </div>
              <DailyRevenueChart data={chartData} />
            </div>
            <div className="rounded-xl border bg-card p-4 shadow-sm">
              <h2 className="mb-3 text-sm font-semibold">Formas de pagamento hoje</h2>
              <PaymentMethodDonut data={todayPaymentBreakdown} />
            </div>
          </div>
        )}
        <div className="flex flex-col gap-6">
          <QuickActionsCard />
          <LowStockCard products={lowStockProducts} threshold={LOW_STOCK_THRESHOLD} />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <TopProductsCard products={topProducts.slice(0, 5)} />
        <ExpensesCard expenses={monthExpenses.slice(0, 5)} total={monthExpensesTotal} />
        <RecentSalesCard sales={recentSales} />
      </div>
    </div>
  );
}
