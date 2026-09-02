import { UsersPageClient } from "@/front/users/UsersPageClient";
import { getCurrentUserId } from "@/api/lib/current-user";
import { requirePermission } from "@/api/lib/require-permission";
import { parsePageParam, parsePageSizeParam, parseSearchParam } from "@/utils/pagination";

export const dynamic = "force-dynamic";

type UsersPageProps = {
  searchParams: Promise<{ page?: string; pageSize?: string; q?: string }>;
};

export default async function UsersPage({ searchParams }: UsersPageProps) {
  await requirePermission("manage_users");
  const { page: pageParam, pageSize: pageSizeParam, q } = await searchParams;
  const page = parsePageParam(pageParam);
  const pageSize = parsePageSizeParam(pageSizeParam);
  const search = parseSearchParam(q);
  const currentUserId = await getCurrentUserId();

  return (
    <UsersPageClient page={page} pageSize={pageSize} search={search} currentUserId={currentUserId} />
  );
}
