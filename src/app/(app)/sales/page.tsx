import Link from "next/link";

import { BackButton } from "@/components/back-button";
import { ListFilters } from "@/components/list-filters";
import { ListNavigationProvider } from "@/components/list-navigation-provider";
import { ListTableSkeleton } from "@/components/list-table-skeleton";
import { TablePagination } from "@/components/table-pagination";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SalesTable } from "@/front/sales/SalesTable";
import type { getSales } from "@/api/features/sales/sale.repository";
import { executeGraphQL } from "@/api/graphql/execute";
import { getTotalPages, parsePageParam, parsePageSizeParam, parseSearchParam } from "@/utils/pagination";

export const dynamic = "force-dynamic";

type SalesPageProps = {
  searchParams: Promise<{ page?: string; pageSize?: string; q?: string }>;
};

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
  sales: Awaited<ReturnType<typeof getSales>>;
};

export default async function SalesPage({ searchParams }: SalesPageProps) {
  const { page: pageParam, pageSize: pageSizeParam, q } = await searchParams;
  const page = parsePageParam(pageParam);
  const pageSize = parsePageSizeParam(pageSizeParam);
  const search = parseSearchParam(q);
  const {
    sales: { items: sales, totalCount },
  } = await executeGraphQL<SalesQueryResult>(SALES_QUERY, { page, pageSize, search: search ?? null });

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
            <SalesTable sales={sales} search={search} />
          </Card>
          <ListTableSkeleton />
        </div>
        <TablePagination
          page={page}
          totalPages={getTotalPages(totalCount, pageSize)}
          basePath="/sales"
          extraParams={{ q: search, pageSize: String(pageSize) }}
        />
      </ListNavigationProvider>
    </div>
  );
}
