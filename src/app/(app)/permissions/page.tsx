import { BackButton } from "@/components/back-button";
import { RolesManager } from "@/features/permissions/RolesManager";
import { getAllPermissions, getRolesWithPermissions } from "@/server/features/permissions/permission.repository";
import { requirePermission } from "@/server/lib/require-permission";

export const dynamic = "force-dynamic";

export default async function PermissionsPage() {
  await requirePermission("manage_users");
  const [roles, allPermissions] = await Promise.all([getRolesWithPermissions(), getAllPermissions()]);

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
