"use client";

import Link from "next/link";

import { BackButton } from "@/components/back-button";
import { ListFilters } from "@/components/list-filters";
import { ListNavigationProvider } from "@/components/list-navigation-provider";
import { ListTableSkeleton } from "@/components/list-table-skeleton";
import { TablePagination } from "@/components/table-pagination";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useGraphQLQuery } from "@/front/lib/use-graphql-query";
import { getTotalPages } from "@/utils/pagination";

import { SalesTable, type SalesTableRow } from "./SalesTable";

const SALES_QUERY = /* GraphQL */ `
  query Sales($page: Int!, $pageSize: Int!, $search: String) {
    sales(page: $page, pageSize: $pageSize, search: $search) {
      items {
        id
        status
        totalAmount
        soldAt
        paymentMethodName
        customerName
      }
      totalCount
    }
  }
`;

type SalesQueryResult = {
  sales: { items: SalesTableRow[]; totalCount: number };
};

type SalesPageClientProps = {
  page: number;
  pageSize: number;
  search?: string;
};

export function SalesPageClient({ page, pageSize, search }: SalesPageClientProps) {
  const { data, loading } = useGraphQLQuery<SalesQueryResult>(SALES_QUERY, {
    page,
    pageSize,
    search: search ?? null,
  });

  return (
    <div className="flex flex-col gap-6 p-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <BackButton />
          <h1 className="text-2xl font-semibold">Vendas</h1>
        </div>
        <Button nativeButton={false} render={<Link href="/sales/new">Nova venda</Link>} />
      </div>
      <ListNavigationProvider>
        <ListFilters
          basePath="/sales"
          searchPlaceholder="Buscar por cliente..."
          currentSearch={search ?? ""}
          currentPageSize={pageSize}
        />
        <div className="relative">
          <Card className="p-4 shadow-sm">
            {data && <SalesTable sales={data.sales.items} search={search} />}
          </Card>
          {loading && <ListTableSkeleton />}
        </div>
        {data && (
          <TablePagination
            page={page}
            totalPages={getTotalPages(data.sales.totalCount, pageSize)}
            basePath="/sales"
            extraParams={{ q: search, pageSize: String(pageSize) }}
          />
        )}
      </ListNavigationProvider>
    </div>
  );
}
