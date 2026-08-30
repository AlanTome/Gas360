import Link from "next/link";

import { TablePagination } from "@/components/table-pagination";
import { Button } from "@/components/ui/button";
import { SalesTable } from "@/features/sales/SalesTable";
import { getSales } from "@/features/sales/queries";
import { DEFAULT_PAGE_SIZE, getTotalPages, parsePageParam } from "@/utils/pagination";

export const dynamic = "force-dynamic";

type SalesPageProps = {
  searchParams: Promise<{ page?: string }>;
};

export default async function SalesPage({ searchParams }: SalesPageProps) {
  const { page: pageParam } = await searchParams;
  const page = parsePageParam(pageParam);
  const { items: sales, totalCount } = await getSales(page, DEFAULT_PAGE_SIZE);

  return (
    <div className="flex flex-col gap-6 p-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Vendas</h1>
        <Button nativeButton={false} render={<Link href="/sales/new">Nova venda</Link>} />
      </div>
      <SalesTable sales={sales} />
      <TablePagination
        page={page}
        totalPages={getTotalPages(totalCount, DEFAULT_PAGE_SIZE)}
        basePath="/sales"
      />
    </div>
  );
}
