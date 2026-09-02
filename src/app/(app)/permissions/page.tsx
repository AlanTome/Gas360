import { BackButton } from "@/components/back-button";
import { RolesManager } from "@/front/permissions/RolesManager";
import type { getAllPermissions } from "@/api/features/permissions/permission.repository";
import { executeGraphQL } from "@/api/graphql/execute";
import { requirePermission } from "@/api/lib/require-permission";
import type { PermissionKey } from "@/api/lib/permissions";

export const dynamic = "force-dynamic";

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
  allPermissions: Awaited<ReturnType<typeof getAllPermissions>>;
};

export default async function PermissionsPage() {
  await requirePermission("manage_users");
  const { rolesWithPermissions, allPermissions } =
    await executeGraphQL<PermissionsPageQueryResult>(PERMISSIONS_PAGE_QUERY);
  // GraphQL não tem um tipo "Set" nativo — a query retorna uma lista simples,
  // então convertemos de volta pro Set que o RolesManager já espera.
  const roles = rolesWithPermissions.map((role) => ({
    ...role,
    permissionKeys: new Set(role.permissionKeys),
  }));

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
      <RolesManager roles={roles} allPermissions={allPermissions} />
    </div>
  );
}
