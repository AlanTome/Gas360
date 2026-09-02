import { CustomersPageClient } from "@/front/customers/CustomersPageClient";
import { getCurrentPermissionKeys } from "@/api/lib/require-permission";
import { parsePageParam, parsePageSizeParam, parseSearchParam } from "@/utils/pagination";

export const dynamic = "force-dynamic";

type CustomersPageProps = {
  searchParams: Promise<{ page?: string; pageSize?: string; q?: string; new?: string }>;
};

export default async function CustomersPage({ searchParams }: CustomersPageProps) {
  const { page: pageParam, pageSize: pageSizeParam, q, new: newParam } = await searchParams;
  const page = parsePageParam(pageParam);
  const pageSize = parsePageSizeParam(pageSizeParam);
  const search = parseSearchParam(q);
  const permissionKeys = await getCurrentPermissionKeys();

  return (
    <CustomersPageClient
      page={page}
      pageSize={pageSize}
      search={search}
      defaultOpen={newParam === "1"}
      canManageSensitive={permissionKeys.has("manage_sensitive")}
    />
  );
}
