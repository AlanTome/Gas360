import { ReportsPageClient } from "@/front/reports/ReportsPageClient";
import { requirePermission } from "@/api/lib/require-permission";
import { getCurrentMonthRange } from "@/utils/date-range";

export const dynamic = "force-dynamic";

type ReportsPageProps = {
  searchParams: Promise<{ start?: string; end?: string }>;
};

export default async function ReportsPage({ searchParams }: ReportsPageProps) {
  await requirePermission("view_financial");
  const { start: startParam, end: endParam } = await searchParams;
  const defaultRange = getCurrentMonthRange();
  const start = startParam || defaultRange.start;
  const end = endParam || defaultRange.end;

  return <ReportsPageClient start={start} end={end} />;
}
