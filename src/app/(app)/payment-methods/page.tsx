import { PaymentMethodsPageClient } from "@/front/payments/PaymentMethodsPageClient";
import { getCurrentPermissionKeys } from "@/api/lib/require-permission";
import { parsePageParam, parsePageSizeParam, parseSearchParam } from "@/utils/pagination";

export const dynamic = "force-dynamic";

type PaymentMethodsPageProps = {
  searchParams: Promise<{ page?: string; pageSize?: string; q?: string }>;
};

export default async function PaymentMethodsPage({ searchParams }: PaymentMethodsPageProps) {
  const { page: pageParam, pageSize: pageSizeParam, q } = await searchParams;
  const page = parsePageParam(pageParam);
  const pageSize = parsePageSizeParam(pageSizeParam);
  const search = parseSearchParam(q);
  const permissionKeys = await getCurrentPermissionKeys();

  return (
    <PaymentMethodsPageClient
      page={page}
      pageSize={pageSize}
      search={search}
      canManageSensitive={permissionKeys.has("manage_sensitive")}
    />
  );
}
