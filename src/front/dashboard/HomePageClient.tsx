"use client";

import Link from "next/link";
import { CircleDollarSign, ShoppingBag, Tag, TrendingUp } from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { useGraphQLQuery } from "@/front/lib/use-graphql-query";
import { formatDateParam, getCurrentMonthRange, shiftDate } from "@/utils/date-range";
import { formatCurrency } from "@/utils/format-currency";

import { DailyRevenueChart } from "./DailyRevenueChart";
import { ExpensesCard } from "./ExpensesCard";
import { LowStockCard } from "./LowStockCard";
import { PaymentMethodDonut } from "./PaymentMethodDonut";
import { QuickActionsCard } from "./QuickActionsCard";
import { RecentSalesCard } from "./RecentSalesCard";
import { StatCard } from "./StatCard";
import { TopProductsCard } from "./TopProductsCard";

const LOW_STOCK_THRESHOLD = 5;

function calculateTrendPercent(current: number, previous: number): number | null {
  if (previous === 0) return null;
  return ((current - previous) / Math.abs(previous)) * 100;
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Bom dia";
  if (hour < 18) return "Boa tarde";
  return "Boa noite";
}

const HOME_ALWAYS_QUERY = /* GraphQL */ `
  query HomeAlwaysData($sevenDaysAgo: String!, $today: String!, $monthStart: String!, $monthEnd: String!) {
    lowStockProducts(threshold: 5) {
      id
      name
      unit
      stock
    }
    salesByProduct(startDate: $sevenDaysAgo, endDate: $today) {
      productId
      productName
      quantity
      revenue
    }
    expensesInRange(startDate: $monthStart, endDate: $monthEnd) {
      id
      description
      amount
      expenseDate
      active
    }
    recentSales(limit: 5) {
      id
      status
      totalAmount
      soldAt
      paymentMethodName
      customerName
    }
  }
`;

type HomeAlwaysQueryResult = {
  lowStockProducts: { id: number; name: string; unit: string; stock: number }[];
  salesByProduct: { productId: number; productName: string; quantity: number; revenue: number }[];
  expensesInRange: { id: number; description: string; amount: string; expenseDate: string; active: boolean }[];
  recentSales: {
    id: number;
    status: "completed" | "cancelled";
    totalAmount: string;
    soldAt: string;
    paymentMethodName: string | null;
    customerName: string | null;
  }[];
};

const HOME_FINANCIAL_QUERY = /* GraphQL */ `
  query HomeFinancialData($today: String!) {
    todayVsYesterday {
      today {
        date
        revenue
        netProfit
        salesCount
        averageTicket
      }
      yesterday {
        date
        revenue
        netProfit
        salesCount
        averageTicket
      }
    }
    dailyRevenue(days: 7) {
      date
      revenue
    }
    salesByPaymentMethod(startDate: $today, endDate: $today) {
      paymentMethodId
      paymentMethodName
      quantity
      total
    }
  }
`;

type DaySummary = {
  date: string;
  revenue: number;
  netProfit: number;
  salesCount: number;
  averageTicket: number;
};

type HomeFinancialQueryResult = {
  todayVsYesterday: { today: DaySummary; yesterday: DaySummary };
  dailyRevenue: { date: string; revenue: number }[];
  salesByPaymentMethod: { paymentMethodId: number; paymentMethodName: string; quantity: number; total: number }[];
};

type HomePageClientProps = {
  canViewFinancial: boolean;
};

export function HomePageClient({ canViewFinancial }: HomePageClientProps) {
  // Calculado só depois de montar no navegador: como esse componente é
  // renderizado tanto no servidor quanto no cliente (hidratação), usar a
  // hora atual direto no render pode dar hora diferente nos dois lados
  // (fuso do servidor vs. do navegador) e quebrar a hidratação.
  const [greeting, setGreeting] = useState("Olá");
  useEffect(() => {
    // Padrão recomendado pelo React pra evitar mismatch de hidratação com
    // um valor que só existe no navegador (aqui, a hora local real).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setGreeting(getGreeting());
  }, []);

  const todayStr = formatDateParam(new Date());
  const sevenDaysAgoStr = shiftDate(todayStr, -6);
  const monthRange = getCurrentMonthRange();

  const { data: alwaysData } = useGraphQLQuery<HomeAlwaysQueryResult>(HOME_ALWAYS_QUERY, {
    sevenDaysAgo: sevenDaysAgoStr,
    today: todayStr,
    monthStart: monthRange.start,
    monthEnd: monthRange.end,
  });

  const { data: financialData } = useGraphQLQuery<HomeFinancialQueryResult>(
    HOME_FINANCIAL_QUERY,
    { today: todayStr },
    { enabled: canViewFinancial },
  );

  const lowStockProducts = alwaysData?.lowStockProducts ?? [];
  const topProducts = alwaysData?.salesByProduct ?? [];
  const monthExpenses = alwaysData?.expensesInRange ?? [];
  const recentSales = alwaysData?.recentSales ?? [];

  const financialToday = financialData?.todayVsYesterday ?? null;
  const dailyRevenue = financialData?.dailyRevenue ?? null;
  const todayPaymentBreakdown = financialData?.salesByPaymentMethod ?? null;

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
          <h1 className="text-2xl font-semibold">{greeting}! 👋</h1>
          <p className="text-sm text-muted-foreground">Aqui está o resumo do seu negócio hoje.</p>
        </div>
        <Button size="lg" nativeButton={false} render={<Link href="/sales/new">+ Nova venda</Link>} />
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
