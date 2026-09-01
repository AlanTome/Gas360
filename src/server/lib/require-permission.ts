import { redirect } from "next/navigation";

import { getUserPermissionKeys, userHasPermission } from "@/server/features/permissions/permission.repository";
import type { PermissionKey } from "@/server/lib/permissions";
import { getSessionUserId } from "@/server/lib/session";

export async function getCurrentPermissionKeys(): Promise<Set<PermissionKey>> {
  const userId = await getSessionUserId();
  if (!userId) return new Set();
  return getUserPermissionKeys(userId);
}

export async function requirePermission(key: PermissionKey): Promise<number> {
  const userId = await getSessionUserId();
  if (!userId) {
    redirect("/login");
  }

  const allowed = await userHasPermission(userId, key);
  if (!allowed) {
    redirect("/");
  }

  return userId;
}
