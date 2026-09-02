import { BackButton } from "@/components/back-button";
import { ListFilters } from "@/components/list-filters";
import { ListNavigationProvider } from "@/components/list-navigation-provider";
import { ListTableSkeleton } from "@/components/list-table-skeleton";
import { TablePagination } from "@/components/table-pagination";
import { Card } from "@/components/ui/card";
import { NewUserButton } from "@/front/users/NewUserButton";
import { UsersTable } from "@/front/users/UsersTable";
import type { getRoles } from "@/api/features/permissions/permission.repository";
import type { getUsers } from "@/api/features/users/user.repository";
import { executeGraphQL } from "@/api/graphql/execute";
import { getCurrentUserId } from "@/api/lib/current-user";
import { requirePermission } from "@/api/lib/require-permission";
import { getTotalPages, parsePageParam, parsePageSizeParam, parseSearchParam } from "@/utils/pagination";

export const dynamic = "force-dynamic";

type UsersPageProps = {
  searchParams: Promise<{ page?: string; pageSize?: string; q?: string }>;
};

const USERS_PAGE_QUERY = /* GraphQL */ `
  query UsersPageData($page: Int!, $pageSize: Int!, $search: String) {
    users(page: $page, pageSize: $pageSize, search: $search) {
      items {
        id
        name
        email
        roleId
        roleName
      }
      totalCount
    }
    roles {
      id
      name
      isSystem
    }
  }
`;

type UsersPageQueryResult = {
  users: Awaited<ReturnType<typeof getUsers>>;
  roles: Awaited<ReturnType<typeof getRoles>>;
};

export default async function UsersPage({ searchParams }: UsersPageProps) {
  await requirePermission("manage_users");
  const { page: pageParam, pageSize: pageSizeParam, q } = await searchParams;
  const page = parsePageParam(pageParam);
  const pageSize = parsePageSizeParam(pageSizeParam);
  const search = parseSearchParam(q);
  const [
    {
      users: { items: users, totalCount },
      roles,
    },
    currentUserId,
  ] = await Promise.all([
    executeGraphQL<UsersPageQueryResult>(USERS_PAGE_QUERY, { page, pageSize, search: search ?? null }),
    getCurrentUserId(),
  ]);

  return (
    <div className="flex flex-col gap-6 p-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <BackButton />
          <h1 className="text-2xl font-semibold">Usuários</h1>
        </div>
        <NewUserButton roles={roles} />
      </div>
      <ListNavigationProvider>
        <ListFilters
          basePath="/users"
          searchPlaceholder="Buscar por nome ou e-mail..."
          currentSearch={search ?? ""}
          currentPageSize={pageSize}
        />
        <div className="relative">
          <Card className="p-4 shadow-sm">
            <UsersTable users={users} currentUserId={currentUserId} search={search} roles={roles} />
          </Card>
          <ListTableSkeleton />
        </div>
        <TablePagination
          page={page}
          totalPages={getTotalPages(totalCount, pageSize)}
          basePath="/users"
          extraParams={{ q: search, pageSize: String(pageSize) }}
        />
      </ListNavigationProvider>
    </div>
  );
}
