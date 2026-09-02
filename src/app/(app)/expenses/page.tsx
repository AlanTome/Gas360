import { ExpensesPageClient } from "@/front/expenses/ExpensesPageClient";
import { getCurrentPermissionKeys } from "@/api/lib/require-permission";
import { parsePageParam, parsePageSizeParam, parseSearchParam } from "@/utils/pagination";

export const dynamic = "force-dynamic";

type ExpensesPageProps = {
  searchParams: Promise<{ page?: string; pageSize?: string; q?: string; new?: string }>;
};

export default async function ExpensesPage({ searchParams }: ExpensesPageProps) {
  const { page: pageParam, pageSize: pageSizeParam, q, new: newParam } = await searchParams;
  const page = parsePageParam(pageParam);
  const pageSize = parsePageSizeParam(pageSizeParam);
  const search = parseSearchParam(q);
  const permissionKeys = await getCurrentPermissionKeys();

  return (
    <ExpensesPageClient
      page={page}
      pageSize={pageSize}
      search={search}
      defaultOpen={newParam === "1"}
      canManageSensitive={permissionKeys.has("manage_sensitive")}
    />
  );
}
