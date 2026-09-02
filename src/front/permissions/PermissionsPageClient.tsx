"use client";

import { BackButton } from "@/components/back-button";
import { useGraphQLQuery } from "@/front/lib/use-graphql-query";
import type { PermissionKey } from "@/api/lib/permissions";

import { RolesManager } from "./RolesManager";

const PERMISSIONS_PAGE_QUERY = /* GraphQL */ `
  query PermissionsPageData {
    rolesWithPermissions {
      id
      name
      isSystem
      permissionKeys
    }
    allPermissions {
      id
      key
      label
      description
    }
  }
`;

type RoleWithPermissionKeyArray = {
  id: number;
  name: string;
  isSystem: boolean;
  permissionKeys: PermissionKey[];
};

type PermissionsPageQueryResult = {
  rolesWithPermissions: RoleWithPermissionKeyArray[];
  allPermissions: { id: number; key: PermissionKey; label: string; description: string | null }[];
};

export function PermissionsPageClient() {
  const { data, refetch } = useGraphQLQuery<PermissionsPageQueryResult>(PERMISSIONS_PAGE_QUERY, {});

  return (
    <div className="flex flex-col gap-6 p-8">
      <div>
        <div className="flex items-center gap-2">
          <BackButton />
          <h1 className="text-2xl font-semibold">Permissões</h1>
        </div>
        <p className="text-sm text-muted-foreground">
          Defina o que cada papel pode fazer no sistema. O papel Administrador sempre tem todas as
          permissões.
        </p>
      </div>
      {data && (
        <RolesManager
          roles={data.rolesWithPermissions.map((role) => ({
            ...role,
            permissionKeys: new Set(role.permissionKeys),
          }))}
          allPermissions={data.allPermissions}
          refetch={refetch}
        />
      )}
    </div>
  );
}
