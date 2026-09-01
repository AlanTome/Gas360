import { BackButton } from "@/components/back-button";
import { ListFilters } from "@/components/list-filters";
import { ListNavigationProvider } from "@/components/list-navigation-provider";
import { ListTableSkeleton } from "@/components/list-table-skeleton";
import { TablePagination } from "@/components/table-pagination";
import { Card } from "@/components/ui/card";
import { InventoryMovementsTable } from "@/features/inventory/InventoryMovementsTable";
import { NewInventoryAdjustmentButton } from "@/features/inventory/NewInventoryAdjustmentButton";
import { getInventoryMovements } from "@/server/features/inventory/inventory.repository";
import { getActiveProducts } from "@/server/features/products/product.repository";
import { getTotalPages, parsePageParam, parsePageSizeParam, parseSearchParam } from "@/utils/pagination";

export const dynamic = "force-dynamic";

type InventoryPageProps = {
  searchParams: Promise<{ page?: string; pageSize?: string; q?: string }>;
};

export default async function InventoryPage({ searchParams }: InventoryPageProps) {
  const { page: pageParam, pageSize: pageSizeParam, q } = await searchParams;
  const page = parsePageParam(pageParam);
  const pageSize = parsePageSizeParam(pageSizeParam);
  const search = parseSearchParam(q);
  const [{ items: movements, totalCount }, products] = await Promise.all([
    getInventoryMovements(page, pageSize, search),
    getActiveProducts(),
  ]);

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
