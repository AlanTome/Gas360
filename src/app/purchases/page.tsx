import Link from "next/link";

import { TablePagination } from "@/components/table-pagination";
import { Button } from "@/components/ui/button";
import { PurchasesTable } from "@/features/purchases/PurchasesTable";
import { getPurchases } from "@/features/purchases/queries";
import { DEFAULT_PAGE_SIZE, getTotalPages, parsePageParam } from "@/utils/pagination";

export const dynamic = "force-dynamic";

type PurchasesPageProps = {
  searchParams: Promise<{ page?: string }>;
};

export default async function PurchasesPage({ searchParams }: PurchasesPageProps) {
  const { page: pageParam } = await searchParams;
  const page = parsePageParam(pageParam);
  const { items: purchases, totalCount } = await getPurchases(page, DEFAULT_PAGE_SIZE);

  return (
    <div className="flex flex-col gap-6 p-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Compras</h1>
        <Button nativeButton={false} render={<Link href="/purchases/new">Nova compra</Link>} />
      </div>
      <PurchasesTable purchases={purchases} />
      <TablePagination
        page={page}
        totalPages={getTotalPages(totalCount, DEFAULT_PAGE_SIZE)}
        basePath="/purchases"
      />
    </div>
  );
}
