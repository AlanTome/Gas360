"use client";

import { BackButton } from "@/components/back-button";
import { ListFilters } from "@/components/list-filters";
import { ListNavigationProvider } from "@/components/list-navigation-provider";
import { ListTableSkeleton } from "@/components/list-table-skeleton";
import { TablePagination } from "@/components/table-pagination";
import { Card } from "@/components/ui/card";
import { useGraphQLQuery } from "@/front/lib/use-graphql-query";
import { getTotalPages } from "@/utils/pagination";

import { NewUserButton } from "./NewUserButton";
import { UsersTable, type UsersTableUser } from "./UsersTable";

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
  users: { items: UsersTableUser[]; totalCount: number };
  roles: { id: number; name: string; isSystem: boolean }[];
};

type UsersPageClientProps = {
  page: number;
  pageSize: number;
  search?: string;
  currentUserId: number;
};

export function UsersPageClient({ page, pageSize, search, currentUserId }: UsersPageClientProps) {
  const { data, loading, refetch } = useGraphQLQuery<UsersPageQueryResult>(USERS_PAGE_QUERY, {
    page,
    pageSize,
    search: search ?? null,
  });

  return (
    <div className="flex flex-col gap-6 p-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <BackButton />
          <h1 className="text-2xl font-semibold">Usuários</h1>
        </div>
        {data && <NewUserButton roles={data.roles} onCreated={refetch} />}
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
            {data && (
              <UsersTable
                users={data.users.items}
                currentUserId={currentUserId}
                search={search}
                roles={data.roles}
                refetch={refetch}
              />
            )}
          </Card>
          {loading && <ListTableSkeleton />}
        </div>
        {data && (
          <TablePagination
            page={page}
            totalPages={getTotalPages(data.users.totalCount, pageSize)}
            basePath="/users"
            extraParams={{ q: search, pageSize: String(pageSize) }}
          />
        )}
      </ListNavigationProvider>
    </div>
  );
}
