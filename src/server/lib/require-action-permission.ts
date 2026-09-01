import { userHasPermission } from "@/server/features/permissions/permission.repository";
import type { PermissionKey } from "@/server/lib/permissions";
import { getCurrentUserId } from "@/server/lib/current-user";

export async function requireActionPermission(key: PermissionKey): Promise<number> {
  const userId = await getCurrentUserId();
  const allowed = await userHasPermission(userId, key);
  if (!allowed) {
    throw new Error("Você não tem permissão para executar esta ação.");
  }
  return userId;
}
