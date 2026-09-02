"use client";

import { BackButton } from "@/components/back-button";
import { ListFilters } from "@/components/list-filters";
import { ListNavigationProvider } from "@/components/list-navigation-provider";
import { ListTableSkeleton } from "@/components/list-table-skeleton";
import { TablePagination } from "@/components/table-pagination";
import { Card } from "@/components/ui/card";
import { useGraphQLQuery } from "@/front/lib/use-graphql-query";
import { getTotalPages } from "@/utils/pagination";

import { AuditLogTable, type AuditLogRow } from "./AuditLogTable";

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
  auditLogs: { items: AuditLogRow[]; totalCount: number };
};

type AuditPageClientProps = {
  page: number;
  pageSize: number;
  search?: string;
};

export function AuditPageClient({ page, pageSize, search }: AuditPageClientProps) {
  const { data, loading } = useGraphQLQuery<AuditLogsQueryResult>(AUDIT_LOGS_QUERY, {
    page,
    pageSize,
    search: search ?? null,
  });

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
            {data && <AuditLogTable logs={data.auditLogs.items} search={search} />}
          </Card>
          {loading && <ListTableSkeleton />}
        </div>
        {data && (
          <TablePagination
            page={page}
            totalPages={getTotalPages(data.auditLogs.totalCount, pageSize)}
            basePath="/audit"
            extraParams={{ q: search, pageSize: String(pageSize) }}
          />
        )}
      </ListNavigationProvider>
    </div>
  );
}
