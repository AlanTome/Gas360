import { BackButton } from "@/components/back-button";
import { ListFilters } from "@/components/list-filters";
import { ListNavigationProvider } from "@/components/list-navigation-provider";
import { ListTableSkeleton } from "@/components/list-table-skeleton";
import { TablePagination } from "@/components/table-pagination";
import { Card } from "@/components/ui/card";
import { AuditLogTable } from "@/front/audit/AuditLogTable";
import type { getAuditLogs } from "@/api/features/audit/audit.repository";
import { executeGraphQL } from "@/api/graphql/execute";
import { requirePermission } from "@/api/lib/require-permission";
import { getTotalPages, parsePageParam, parsePageSizeParam, parseSearchParam } from "@/utils/pagination";

export const dynamic = "force-dynamic";

type AuditPageProps = {
  searchParams: Promise<{ page?: string; pageSize?: string; q?: string }>;
};

const AUDIT_LOGS_QUERY = /* GraphQL */ `
  query AuditLogs($page: Int!, $pageSize: Int!, $search: String) {
    auditLogs(page: $page, pageSize: $pageSize, search: $search) {
      items {
        id
        action
        entityType
        entityId
        description
        createdAt
        userName
      }
      totalCount
    }
  }
`;

type AuditLogsQueryResult = {
  auditLogs: Awaited<ReturnType<typeof getAuditLogs>>;
};

export default async function AuditPage({ searchParams }: AuditPageProps) {
  await requirePermission("view_audit");
  const { page: pageParam, pageSize: pageSizeParam, q } = await searchParams;
  const page = parsePageParam(pageParam);
  const pageSize = parsePageSizeParam(pageSizeParam);
  const search = parseSearchParam(q);
  const {
    auditLogs: { items: logs, totalCount },
  } = await executeGraphQL<AuditLogsQueryResult>(AUDIT_LOGS_QUERY, { page, pageSize, search: search ?? null });

  return (
    <div className="flex flex-col gap-6 p-8">
      <div className="flex items-center gap-2">
        <BackButton />
        <h1 className="text-2xl font-semibold">Auditoria</h1>
      </div>
      <ListNavigationProvider>
        <ListFilters
          basePath="/audit"
          searchPlaceholder="Buscar por descrição ou usuário..."
          currentSearch={search ?? ""}
          currentPageSize={pageSize}
        />
        <div className="relative">
          <Card className="p-4 shadow-sm">
            <AuditLogTable logs={logs} search={search} />
          </Card>
          <ListTableSkeleton />
        </div>
        <TablePagination
          page={page}
          totalPages={getTotalPages(totalCount, pageSize)}
          basePath="/audit"
          extraParams={{ q: search, pageSize: String(pageSize) }}
        />
      </ListNavigationProvider>
    </div>
  );
}
