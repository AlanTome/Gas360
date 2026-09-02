"use client";

import { BackButton } from "@/components/back-button";
import { ListFilters } from "@/components/list-filters";
import { ListNavigationProvider } from "@/components/list-navigation-provider";
import { ListTableSkeleton } from "@/components/list-table-skeleton";
import { TablePagination } from "@/components/table-pagination";
import { Card } from "@/components/ui/card";
import { useGraphQLQuery } from "@/front/lib/use-graphql-query";
import { getTotalPages } from "@/utils/pagination";

import { ExpensesTable, type ExpensesTableExpense } from "./ExpensesTable";
import { NewExpenseButton } from "./NewExpenseButton";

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
  expenses: { items: ExpensesTableExpense[]; totalCount: number };
};

type ExpensesPageClientProps = {
  page: number;
  pageSize: number;
  search?: string;
  defaultOpen: boolean;
  canManageSensitive: boolean;
};

export function ExpensesPageClient({
  page,
  pageSize,
  search,
  defaultOpen,
  canManageSensitive,
}: ExpensesPageClientProps) {
  const { data, loading, refetch } = useGraphQLQuery<ExpensesQueryResult>(EXPENSES_QUERY, {
    page,
    pageSize,
    search: search ?? null,
  });

  return (
    <div className="flex flex-col gap-6 p-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <BackButton />
          <h1 className="text-2xl font-semibold">Despesas</h1>
        </div>
        <NewExpenseButton defaultOpen={defaultOpen} onCreated={refetch} />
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
            {data && (
              <ExpensesTable
                expenses={data.expenses.items}
                search={search}
                canManageSensitive={canManageSensitive}
                refetch={refetch}
              />
            )}
          </Card>
          {loading && <ListTableSkeleton />}
        </div>
        {data && (
          <TablePagination
            page={page}
            totalPages={getTotalPages(data.expenses.totalCount, pageSize)}
            basePath="/expenses"
            extraParams={{ q: search, pageSize: String(pageSize) }}
          />
        )}
      </ListNavigationProvider>
    </div>
  );
}
