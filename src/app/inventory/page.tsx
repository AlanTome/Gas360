import Link from "next/link";

import { TablePagination } from "@/components/table-pagination";
import { Button } from "@/components/ui/button";
import { InventoryMovementsTable } from "@/features/inventory/InventoryMovementsTable";
import { getInventoryMovements } from "@/features/inventory/queries";
import { DEFAULT_PAGE_SIZE, getTotalPages, parsePageParam } from "@/utils/pagination";

export const dynamic = "force-dynamic";

type InventoryPageProps = {
  searchParams: Promise<{ page?: string }>;
};

export default async function InventoryPage({ searchParams }: InventoryPageProps) {
  const { page: pageParam } = await searchParams;
  const page = parsePageParam(pageParam);
  const { items: movements, totalCount } = await getInventoryMovements(page, DEFAULT_PAGE_SIZE);

  return (
    <div className="flex flex-col gap-6 p-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Estoque</h1>
        <Button nativeButton={false} render={<Link href="/inventory/new">Novo ajuste</Link>} />
      </div>
      <InventoryMovementsTable movements={movements} />
      <TablePagination
        page={page}
        totalPages={getTotalPages(totalCount, DEFAULT_PAGE_SIZE)}
        basePath="/inventory"
      />
    </div>
  );
}
