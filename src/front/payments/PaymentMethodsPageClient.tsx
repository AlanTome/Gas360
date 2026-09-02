"use client";

import { BackButton } from "@/components/back-button";
import { ListFilters } from "@/components/list-filters";
import { ListNavigationProvider } from "@/components/list-navigation-provider";
import { ListTableSkeleton } from "@/components/list-table-skeleton";
import { TablePagination } from "@/components/table-pagination";
import { Card } from "@/components/ui/card";
import { useGraphQLQuery } from "@/front/lib/use-graphql-query";
import { getTotalPages } from "@/utils/pagination";

import { NewPaymentMethodButton } from "./NewPaymentMethodButton";
import { PaymentMethodsTable, type PaymentMethodsTableMethod } from "./PaymentMethodsTable";

const PAYMENT_METHODS_QUERY = /* GraphQL */ `
  query PaymentMethods($page: Int!, $pageSize: Int!, $search: String) {
    paymentMethods(page: $page, pageSize: $pageSize, search: $search) {
      items {
        id
        name
        feePercentage
        active
      }
      totalCount
    }
  }
`;

type PaymentMethodsQueryResult = {
  paymentMethods: { items: PaymentMethodsTableMethod[]; totalCount: number };
};

type PaymentMethodsPageClientProps = {
  page: number;
  pageSize: number;
  search?: string;
  canManageSensitive: boolean;
};

export function PaymentMethodsPageClient({
  page,
  pageSize,
  search,
  canManageSensitive,
}: PaymentMethodsPageClientProps) {
  const { data, loading, refetch } = useGraphQLQuery<PaymentMethodsQueryResult>(PAYMENT_METHODS_QUERY, {
    page,
    pageSize,
    search: search ?? null,
  });

  return (
    <div className="flex flex-col gap-6 p-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <BackButton />
          <h1 className="text-2xl font-semibold">Formas de pagamento</h1>
        </div>
        <NewPaymentMethodButton onCreated={refetch} />
      </div>
      <ListNavigationProvider>
        <ListFilters
          basePath="/payment-methods"
          searchPlaceholder="Buscar por nome..."
          currentSearch={search ?? ""}
          currentPageSize={pageSize}
        />
        <div className="relative">
          <Card className="p-4 shadow-sm">
            {data && (
              <PaymentMethodsTable
                paymentMethods={data.paymentMethods.items}
                canManageSensitive={canManageSensitive}
                search={search}
                refetch={refetch}
              />
            )}
          </Card>
          {loading && <ListTableSkeleton />}
        </div>
        {data && (
          <TablePagination
            page={page}
            totalPages={getTotalPages(data.paymentMethods.totalCount, pageSize)}
            basePath="/payment-methods"
            extraParams={{ q: search, pageSize: String(pageSize) }}
          />
        )}
      </ListNavigationProvider>
    </div>
  );
}
