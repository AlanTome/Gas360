import Link from "next/link";

import { TablePagination } from "@/components/table-pagination";
import { Button } from "@/components/ui/button";
import { ExpensesTable } from "@/features/expenses/ExpensesTable";
import { getExpenses } from "@/features/expenses/queries";
import { DEFAULT_PAGE_SIZE, getTotalPages, parsePageParam } from "@/utils/pagination";

export const dynamic = "force-dynamic";

type ExpensesPageProps = {
  searchParams: Promise<{ page?: string }>;
};

export default async function ExpensesPage({ searchParams }: ExpensesPageProps) {
  const { page: pageParam } = await searchParams;
  const page = parsePageParam(pageParam);
  const { items: expenses, totalCount } = await getExpenses(page, DEFAULT_PAGE_SIZE);

  return (
    <div className="flex flex-col gap-6 p-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Despesas</h1>
        <Button nativeButton={false} render={<Link href="/expenses/new">Nova despesa</Link>} />
      </div>
      <ExpensesTable expenses={expenses} />
      <TablePagination
        page={page}
        totalPages={getTotalPages(totalCount, DEFAULT_PAGE_SIZE)}
        basePath="/expenses"
      />
    </div>
  );
}
