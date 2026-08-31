import { RolesManager } from "@/features/permissions/RolesManager";
import { getAllPermissions, getRolesWithPermissions } from "@/features/permissions/queries";
import { requirePermission } from "@/lib/require-permission";

export const dynamic = "force-dynamic";

export default async function PermissionsPage() {
  await requirePermission("manage_users");
  const [roles, allPermissions] = await Promise.all([getRolesWithPermissions(), getAllPermissions()]);

  return (
    <div className="flex flex-col gap-6 p-8">
      <div>
        <h1 className="text-2xl font-semibold">Permissões</h1>
        <p className="text-sm text-muted-foreground">
          Defina o que cada papel pode fazer no sistema. O papel Administrador sempre tem todas as
          permissões.
        </p>
      </div>
      <RolesManager roles={roles} allPermissions={allPermissions} />
    </div>
  );
}
