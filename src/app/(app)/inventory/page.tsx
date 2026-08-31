import Link from "next/link";

import { ListFilters } from "@/components/list-filters";
import { TablePagination } from "@/components/table-pagination";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { InventoryMovementsTable } from "@/features/inventory/InventoryMovementsTable";
import { getInventoryMovements } from "@/features/inventory/queries";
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
  const { items: movements, totalCount } = await getInventoryMovements(page, pageSize, search);

  return (
    <div className="flex flex-col gap-6 p-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Estoque</h1>
        <Button nativeButton={false} render={<Link href="/inventory/new">Novo ajuste</Link>} />
      </div>
      <ListFilters
        basePath="/inventory"
        searchPlaceholder="Buscar por produto..."
        currentSearch={search ?? ""}
        currentPageSize={pageSize}
      />
      <Card className="p-4 shadow-sm">
        <InventoryMovementsTable movements={movements} search={search} />
      </Card>
      <TablePagination
        page={page}
        totalPages={getTotalPages(totalCount, pageSize)}
        basePath="/inventory"
        extraParams={{ q: search, pageSize: String(pageSize) }}
      />
    </div>
  );
}
