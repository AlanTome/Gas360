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

import { PurchasesTable, type PurchasesTableRow } from "./PurchasesTable";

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
  purchases: { items: PurchasesTableRow[]; totalCount: number };
};

type PurchasesPageClientProps = {
  page: number;
  pageSize: number;
  search?: string;
};

export function PurchasesPageClient({ page, pageSize, search }: PurchasesPageClientProps) {
  const { data, loading } = useGraphQLQuery<PurchasesQueryResult>(PURCHASES_QUERY, {
    page,
    pageSize,
    search: search ?? null,
  });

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
            {data && <PurchasesTable purchases={data.purchases.items} search={search} />}
          </Card>
          {loading && <ListTableSkeleton />}
        </div>
        {data && (
          <TablePagination
            page={page}
            totalPages={getTotalPages(data.purchases.totalCount, pageSize)}
            basePath="/purchases"
            extraParams={{ q: search, pageSize: String(pageSize) }}
          />
        )}
      </ListNavigationProvider>
    </div>
  );
}
