import { BackButton } from "@/components/back-button";
import { ListFilters } from "@/components/list-filters";
import { ListNavigationProvider } from "@/components/list-navigation-provider";
import { ListTableSkeleton } from "@/components/list-table-skeleton";
import { TablePagination } from "@/components/table-pagination";
import { Card } from "@/components/ui/card";
import { NewPaymentMethodButton } from "@/front/payments/NewPaymentMethodButton";
import { PaymentMethodsTable } from "@/front/payments/PaymentMethodsTable";
import type { getPaymentMethods } from "@/api/features/payments/payment-method.repository";
import { executeGraphQL } from "@/api/graphql/execute";
import { getCurrentPermissionKeys } from "@/api/lib/require-permission";
import { getTotalPages, parsePageParam, parsePageSizeParam, parseSearchParam } from "@/utils/pagination";

export const dynamic = "force-dynamic";

type PaymentMethodsPageProps = {
  searchParams: Promise<{ page?: string; pageSize?: string; q?: string }>;
};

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
  paymentMethods: Awaited<ReturnType<typeof getPaymentMethods>>;
};

export default async function PaymentMethodsPage({ searchParams }: PaymentMethodsPageProps) {
  const { page: pageParam, pageSize: pageSizeParam, q } = await searchParams;
  const page = parsePageParam(pageParam);
  const pageSize = parsePageSizeParam(pageSizeParam);
  const search = parseSearchParam(q);
  const [{ paymentMethods: { items: paymentMethods, totalCount } }, permissionKeys] = await Promise.all([
    executeGraphQL<PaymentMethodsQueryResult>(PAYMENT_METHODS_QUERY, { page, pageSize, search: search ?? null }),
    getCurrentPermissionKeys(),
  ]);
  const canManageSensitive = permissionKeys.has("manage_sensitive");

  return (
    <div className="flex flex-col gap-6 p-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <BackButton />
          <h1 className="text-2xl font-semibold">Formas de pagamento</h1>
        </div>
        <NewPaymentMethodButton />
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
            <PaymentMethodsTable
              paymentMethods={paymentMethods}
              canManageSensitive={canManageSensitive}
              search={search}
            />
          </Card>
          <ListTableSkeleton />
        </div>
        <TablePagination
          page={page}
          totalPages={getTotalPages(totalCount, pageSize)}
          basePath="/payment-methods"
          extraParams={{ q: search, pageSize: String(pageSize) }}
        />
      </ListNavigationProvider>
    </div>
  );
}
