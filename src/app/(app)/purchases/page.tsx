import Link from "next/link";

import { BackButton } from "@/components/back-button";
import { ListFilters } from "@/components/list-filters";
import { ListNavigationProvider } from "@/components/list-navigation-provider";
import { ListTableSkeleton } from "@/components/list-table-skeleton";
import { TablePagination } from "@/components/table-pagination";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PurchasesTable } from "@/front/purchases/PurchasesTable";
import type { getPurchases } from "@/api/features/purchases/purchase.repository";
import { executeGraphQL } from "@/api/graphql/execute";
import { getTotalPages, parsePageParam, parsePageSizeParam, parseSearchParam } from "@/utils/pagination";

export const dynamic = "force-dynamic";

type PurchasesPageProps = {
  searchParams: Promise<{ page?: string; pageSize?: string; q?: string }>;
};

const PURCHASES_QUERY = /* GraphQL */ `
  query Purchases($page: Int!, $pageSize: Int!, $search: String) {
    purchases(page: $page, pageSize: $pageSize, search: $search) {
      items {
        id
        supplierName
        purchasedAt
        totalCost
        itemCount
      }
      totalCount
    }
  }
`;

type PurchasesQueryResult = {
  purchases: Awaited<ReturnType<typeof getPurchases>>;
};

export default async function PurchasesPage({ searchParams }: PurchasesPageProps) {
  const { page: pageParam, pageSize: pageSizeParam, q } = await searchParams;
  const page = parsePageParam(pageParam);
  const pageSize = parsePageSizeParam(pageSizeParam);
  const search = parseSearchParam(q);
  const {
    purchases: { items: purchases, totalCount },
  } = await executeGraphQL<PurchasesQueryResult>(PURCHASES_QUERY, { page, pageSize, search: search ?? null });

  return (
    <div className="flex flex-col gap-6 p-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <BackButton />
          <h1 className="text-2xl font-semibold">Compras</h1>
        </div>
        <Button nativeButton={false} render={<Link href="/purchases/new">Nova compra</Link>} />
      </div>
      <ListNavigationProvider>
        <ListFilters
          basePath="/purchases"
          searchPlaceholder="Buscar por fornecedor..."
          currentSearch={search ?? ""}
          currentPageSize={pageSize}
        />
        <div className="relative">
          <Card className="p-4 shadow-sm">
            <PurchasesTable purchases={purchases} search={search} />
          </Card>
          <ListTableSkeleton />
        </div>
        <TablePagination
          page={page}
          totalPages={getTotalPages(totalCount, pageSize)}
          basePath="/purchases"
          extraParams={{ q: search, pageSize: String(pageSize) }}
        />
      </ListNavigationProvider>
    </div>
  );
}
