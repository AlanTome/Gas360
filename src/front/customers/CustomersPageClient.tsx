"use client";

import { BackButton } from "@/components/back-button";
import { ListFilters } from "@/components/list-filters";
import { ListNavigationProvider } from "@/components/list-navigation-provider";
import { ListTableSkeleton } from "@/components/list-table-skeleton";
import { TablePagination } from "@/components/table-pagination";
import { Card } from "@/components/ui/card";
import { useGraphQLQuery } from "@/front/lib/use-graphql-query";
import { getTotalPages } from "@/utils/pagination";

import { CustomersTable, type CustomersTableCustomer } from "./CustomersTable";
import { NewCustomerButton } from "./NewCustomerButton";

const CUSTOMERS_QUERY = /* GraphQL */ `
  query Customers($page: Int!, $pageSize: Int!, $search: String) {
    customers(page: $page, pageSize: $pageSize, search: $search) {
      items {
        id
        name
        phone
        address
        cpf
        active
      }
      totalCount
    }
  }
`;

type CustomersQueryResult = {
  customers: { items: CustomersTableCustomer[]; totalCount: number };
};

type CustomersPageClientProps = {
  page: number;
  pageSize: number;
  search?: string;
  defaultOpen: boolean;
  canManageSensitive: boolean;
};

export function CustomersPageClient({
  page,
  pageSize,
  search,
  defaultOpen,
  canManageSensitive,
}: CustomersPageClientProps) {
  const { data, loading, refetch } = useGraphQLQuery<CustomersQueryResult>(CUSTOMERS_QUERY, {
    page,
    pageSize,
    search: search ?? null,
  });

  return (
    <div className="flex flex-col gap-6 p-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <BackButton />
          <h1 className="text-2xl font-semibold">Clientes</h1>
        </div>
        <NewCustomerButton defaultOpen={defaultOpen} onCreated={refetch} />
      </div>
      <ListNavigationProvider>
        <ListFilters
          basePath="/customers"
          searchPlaceholder="Buscar por nome..."
          currentSearch={search ?? ""}
          currentPageSize={pageSize}
        />
        <div className="relative">
          <Card className="p-4 shadow-sm">
            {data && (
              <CustomersTable
                customers={data.customers.items}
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
            totalPages={getTotalPages(data.customers.totalCount, pageSize)}
            basePath="/customers"
            extraParams={{ q: search, pageSize: String(pageSize) }}
          />
        )}
      </ListNavigationProvider>
    </div>
  );
}
