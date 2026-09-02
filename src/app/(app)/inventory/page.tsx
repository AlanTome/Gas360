import { BackButton } from "@/components/back-button";
import { ListFilters } from "@/components/list-filters";
import { ListNavigationProvider } from "@/components/list-navigation-provider";
import { ListTableSkeleton } from "@/components/list-table-skeleton";
import { TablePagination } from "@/components/table-pagination";
import { Card } from "@/components/ui/card";
import { InventoryMovementsTable } from "@/front/inventory/InventoryMovementsTable";
import { NewInventoryAdjustmentButton } from "@/front/inventory/NewInventoryAdjustmentButton";
import type { getInventoryMovements } from "@/api/features/inventory/inventory.repository";
import type { getActiveProducts } from "@/api/features/products/product.repository";
import { executeGraphQL } from "@/api/graphql/execute";
import { getTotalPages, parsePageParam, parsePageSizeParam, parseSearchParam } from "@/utils/pagination";

export const dynamic = "force-dynamic";

type InventoryPageProps = {
  searchParams: Promise<{ page?: string; pageSize?: string; q?: string }>;
};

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
      sku
      unit
      salePrice
      costPrice
      active
    }
  }
`;

type InventoryPageQueryResult = {
  inventoryMovements: Awaited<ReturnType<typeof getInventoryMovements>>;
  activeProducts: Awaited<ReturnType<typeof getActiveProducts>>;
};

export default async function InventoryPage({ searchParams }: InventoryPageProps) {
  const { page: pageParam, pageSize: pageSizeParam, q } = await searchParams;
  const page = parsePageParam(pageParam);
  const pageSize = parsePageSizeParam(pageSizeParam);
  const search = parseSearchParam(q);
  const {
    inventoryMovements: { items: movements, totalCount },
    activeProducts: products,
  } = await executeGraphQL<InventoryPageQueryResult>(INVENTORY_PAGE_QUERY, {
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
        <NewInventoryAdjustmentButton products={products} />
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
            <InventoryMovementsTable movements={movements} search={search} />
          </Card>
          <ListTableSkeleton />
        </div>
        <TablePagination
          page={page}
          totalPages={getTotalPages(totalCount, pageSize)}
          basePath="/inventory"
          extraParams={{ q: search, pageSize: String(pageSize) }}
        />
      </ListNavigationProvider>
    </div>
  );
}
