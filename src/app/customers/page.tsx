import Link from "next/link";

import { TablePagination } from "@/components/table-pagination";
import { Button } from "@/components/ui/button";
import { CustomersTable } from "@/features/customers/CustomersTable";
import { getCustomers } from "@/features/customers/queries";
import { DEFAULT_PAGE_SIZE, getTotalPages, parsePageParam } from "@/utils/pagination";

export const dynamic = "force-dynamic";

type CustomersPageProps = {
  searchParams: Promise<{ page?: string }>;
};

export default async function CustomersPage({ searchParams }: CustomersPageProps) {
  const { page: pageParam } = await searchParams;
  const page = parsePageParam(pageParam);
  const { items: customers, totalCount } = await getCustomers(page, DEFAULT_PAGE_SIZE);

  return (
    <div className="flex flex-col gap-6 p-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Clientes</h1>
        <Button nativeButton={false} render={<Link href="/customers/new">Novo cliente</Link>} />
      </div>
      <CustomersTable customers={customers} />
      <TablePagination
        page={page}
        totalPages={getTotalPages(totalCount, DEFAULT_PAGE_SIZE)}
        basePath="/customers"
      />
    </div>
  );
}
