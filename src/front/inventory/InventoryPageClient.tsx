"use client";

import { BackButton } from "@/components/back-button";
import { ListFilters } from "@/components/list-filters";
import { ListNavigationProvider } from "@/components/list-navigation-provider";
import { ListTableSkeleton } from "@/components/list-table-skeleton";
import { TablePagination } from "@/components/table-pagination";
import { Card } from "@/components/ui/card";
import { useGraphQLQuery } from "@/front/lib/use-graphql-query";
import { getTotalPages } from "@/utils/pagination";

import { InventoryMovementsTable, type InventoryMovementRow } from "./InventoryMovementsTable";
import { NewInventoryAdjustmentButton } from "./NewInventoryAdjustmentButton";

const INVENTORY_PAGE_QUERY = /* GraphQL */ `
  query InventoryPageData($page: Int!, $pageSize: Int!, $search: String) {
    inventoryMovements(page: $page, pageSize: $pageSize, search: $search) {
      items {
        id
        productName
        type
        quantity
        reason
        createdAt
        userName
      }
      totalCount
    }
    activeProducts {
      id
      name
    }
  }
`;

type InventoryPageQueryResult = {
  inventoryMovements: { items: InventoryMovementRow[]; totalCount: number };
  activeProducts: { id: number; name: string }[];
};

type InventoryPageClientProps = {
  page: number;
  pageSize: number;
  search?: string;
};

export function InventoryPageClient({ page, pageSize, search }: InventoryPageClientProps) {
  const { data, loading, refetch } = useGraphQLQuery<InventoryPageQueryResult>(INVENTORY_PAGE_QUERY, {
    page,
    pageSize,
    search: search ?? null,
  });

  return (
    <div className="flex flex-col gap-6 p-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <BackButton />
          <h1 className="text-2xl font-semibold">Estoque</h1>
        </div>
        {data && <NewInventoryAdjustmentButton products={data.activeProducts} onCreated={refetch} />}
      </div>
      <ListNavigationProvider>
        <ListFilters
          basePath="/inventory"
          searchPlaceholder="Buscar por produto..."
          currentSearch={search ?? ""}
          currentPageSize={pageSize}
        />
        <div className="relative">
          <Card className="p-4 shadow-sm">
            {data && (
              <InventoryMovementsTable movements={data.inventoryMovements.items} search={search} />
            )}
          </Card>
          {loading && <ListTableSkeleton />}
        </div>
        {data && (
          <TablePagination
            page={page}
            totalPages={getTotalPages(data.inventoryMovements.totalCount, pageSize)}
            basePath="/inventory"
            extraParams={{ q: search, pageSize: String(pageSize) }}
          />
        )}
      </ListNavigationProvider>
    </div>
  );
}
