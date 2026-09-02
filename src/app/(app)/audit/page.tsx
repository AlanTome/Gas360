import { AuditPageClient } from "@/front/audit/AuditPageClient";
import { requirePermission } from "@/api/lib/require-permission";
import { parsePageParam, parsePageSizeParam, parseSearchParam } from "@/utils/pagination";

export const dynamic = "force-dynamic";

type AuditPageProps = {
  searchParams: Promise<{ page?: string; pageSize?: string; q?: string }>;
};

export default async function AuditPage({ searchParams }: AuditPageProps) {
  await requirePermission("view_audit");
  const { page: pageParam, pageSize: pageSizeParam, q } = await searchParams;
  const page = parsePageParam(pageParam);
  const pageSize = parsePageSizeParam(pageSizeParam);
  const search = parseSearchParam(q);

  return <AuditPageClient page={page} pageSize={pageSize} search={search} />;
}
