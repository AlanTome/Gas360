import { FinancePageClient } from "@/front/finance/FinancePageClient";
import { requirePermission } from "@/api/lib/require-permission";
import { parseMonthParam } from "@/utils/date-range";

export const dynamic = "force-dynamic";

type FinancePageProps = {
  searchParams: Promise<{ month?: string }>;
};

export default async function FinancePage({ searchParams }: FinancePageProps) {
  await requirePermission("view_financial");
  const { month: monthParam } = await searchParams;
  const { year, month } = parseMonthParam(monthParam);

  return <FinancePageClient year={year} month={month} />;
}
