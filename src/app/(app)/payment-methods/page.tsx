import Link from "next/link";

import { BackButton } from "@/components/back-button";
import { ListFilters } from "@/components/list-filters";
import { ListNavigationProvider } from "@/components/list-navigation-provider";
import { ListTableSkeleton } from "@/components/list-table-skeleton";
import { TablePagination } from "@/components/table-pagination";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PaymentMethodsTable } from "@/features/payments/PaymentMethodsTable";
import { getPaymentMethods } from "@/features/payments/queries";
import { getCurrentPermissionKeys } from "@/lib/require-permission";
import { getTotalPages, parsePageParam, parsePageSizeParam, parseSearchParam } from "@/utils/pagination";

export const dynamic = "force-dynamic";

type PaymentMethodsPageProps = {
  searchParams: Promise<{ page?: string; pageSize?: string; q?: string }>;
};

export default async function PaymentMethodsPage({ searchParams }: PaymentMethodsPageProps) {
  const { page: pageParam, pageSize: pageSizeParam, q } = await searchParams;
  const page = parsePageParam(pageParam);
  const pageSize = parsePageSizeParam(pageSizeParam);
  const search = parseSearchParam(q);
  const [{ items: paymentMethods, totalCount }, permissionKeys] = await Promise.all([
    getPaymentMethods(page, pageSize, search),
    getCurrentPermissionKeys(),
  ]);
  const canManageSensitive = permissionKeys.has("manage_sensitive");

  return (
    <div className="flex flex-col gap-6 p-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <BackButton href="/" />
          <h1 className="text-2xl font-semibold">Formas de pagamento</h1>
        </div>
        <Button nativeButton={false} render={<Link href="/payment-methods/new">Nova forma de pagamento</Link>} />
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
