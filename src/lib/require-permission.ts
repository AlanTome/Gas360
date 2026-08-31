import { redirect } from "next/navigation";

import { getUserPermissionKeys, userHasPermission } from "@/features/permissions/queries";
import type { PermissionKey } from "@/lib/permissions";
import { getSessionUserId } from "@/lib/session";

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
