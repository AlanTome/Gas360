import { BackButton } from "@/components/back-button";
import { ListFilters } from "@/components/list-filters";
import { ListNavigationProvider } from "@/components/list-navigation-provider";
import { ListTableSkeleton } from "@/components/list-table-skeleton";
import { TablePagination } from "@/components/table-pagination";
import { Card } from "@/components/ui/card";
import { CustomersTable } from "@/front/customers/CustomersTable";
import { NewCustomerButton } from "@/front/customers/NewCustomerButton";
import type { getCustomers } from "@/api/features/customers/customer.repository";
import { executeGraphQL } from "@/api/graphql/execute";
import { getCurrentPermissionKeys } from "@/api/lib/require-permission";
import { getTotalPages, parsePageParam, parsePageSizeParam, parseSearchParam } from "@/utils/pagination";

export const dynamic = "force-dynamic";

type CustomersPageProps = {
  searchParams: Promise<{ page?: string; pageSize?: string; q?: string; new?: string }>;
};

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
  customers: Awaited<ReturnType<typeof getCustomers>>;
};

export default async function CustomersPage({ searchParams }: CustomersPageProps) {
  const { page: pageParam, pageSize: pageSizeParam, q, new: newParam } = await searchParams;
  const page = parsePageParam(pageParam);
  const pageSize = parsePageSizeParam(pageSizeParam);
  const search = parseSearchParam(q);
  const [{ customers: { items: customers, totalCount } }, permissionKeys] = await Promise.all([
    executeGraphQL<CustomersQueryResult>(CUSTOMERS_QUERY, { page, pageSize, search: search ?? null }),
    getCurrentPermissionKeys(),
  ]);
  const canManageSensitive = permissionKeys.has("manage_sensitive");

  return (
    <div className="flex flex-col gap-6 p-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <BackButton />
          <h1 className="text-2xl font-semibold">Clientes</h1>
        </div>
        <NewCustomerButton defaultOpen={newParam === "1"} />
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
            <CustomersTable customers={customers} search={search} canManageSensitive={canManageSensitive} />
          </Card>
          <ListTableSkeleton />
        </div>
        <TablePagination
          page={page}
          totalPages={getTotalPages(totalCount, pageSize)}
          basePath="/customers"
          extraParams={{ q: search, pageSize: String(pageSize) }}
        />
      </ListNavigationProvider>
    </div>
  );
}
