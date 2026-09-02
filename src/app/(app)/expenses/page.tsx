import { BackButton } from "@/components/back-button";
import { ListFilters } from "@/components/list-filters";
import { ListNavigationProvider } from "@/components/list-navigation-provider";
import { ListTableSkeleton } from "@/components/list-table-skeleton";
import { TablePagination } from "@/components/table-pagination";
import { Card } from "@/components/ui/card";
import { ExpensesTable } from "@/front/expenses/ExpensesTable";
import { NewExpenseButton } from "@/front/expenses/NewExpenseButton";
import type { getExpenses } from "@/api/features/expenses/expense.repository";
import { executeGraphQL } from "@/api/graphql/execute";
import { getCurrentPermissionKeys } from "@/api/lib/require-permission";
import { getTotalPages, parsePageParam, parsePageSizeParam, parseSearchParam } from "@/utils/pagination";

export const dynamic = "force-dynamic";

type ExpensesPageProps = {
  searchParams: Promise<{ page?: string; pageSize?: string; q?: string; new?: string }>;
};

const EXPENSES_QUERY = /* GraphQL */ `
  query Expenses($page: Int!, $pageSize: Int!, $search: String) {
    expenses(page: $page, pageSize: $pageSize, search: $search) {
      items {
        id
        description
        amount
        expenseDate
        active
      }
      totalCount
    }
  }
`;

type ExpensesQueryResult = {
  expenses: Awaited<ReturnType<typeof getExpenses>>;
};

export default async function ExpensesPage({ searchParams }: ExpensesPageProps) {
  const { page: pageParam, pageSize: pageSizeParam, q, new: newParam } = await searchParams;
  const page = parsePageParam(pageParam);
  const pageSize = parsePageSizeParam(pageSizeParam);
  const search = parseSearchParam(q);
  const [{ expenses: { items: expenses, totalCount } }, permissionKeys] = await Promise.all([
    executeGraphQL<ExpensesQueryResult>(EXPENSES_QUERY, { page, pageSize, search: search ?? null }),
    getCurrentPermissionKeys(),
  ]);
  const canManageSensitive = permissionKeys.has("manage_sensitive");

  return (
    <div className="flex flex-col gap-6 p-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <BackButton />
          <h1 className="text-2xl font-semibold">Despesas</h1>
        </div>
        <NewExpenseButton defaultOpen={newParam === "1"} />
      </div>
      <ListNavigationProvider>
        <ListFilters
          basePath="/expenses"
          searchPlaceholder="Buscar por descrição..."
          currentSearch={search ?? ""}
          currentPageSize={pageSize}
        />
        <div className="relative">
          <Card className="p-4 shadow-sm">
            <ExpensesTable expenses={expenses} search={search} canManageSensitive={canManageSensitive} />
          </Card>
          <ListTableSkeleton />
        </div>
        <TablePagination
          page={page}
          totalPages={getTotalPages(totalCount, pageSize)}
          basePath="/expenses"
          extraParams={{ q: search, pageSize: String(pageSize) }}
        />
      </ListNavigationProvider>
    </div>
  );
}
