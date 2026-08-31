import { eq } from "drizzle-orm";

import { db } from "@/db/client";
import { permissions, rolePermissions, roles, users } from "@/db/schema";
import type { PermissionKey } from "@/lib/permissions";

export async function getUserPermissionKeys(userId: number): Promise<Set<PermissionKey>> {
  const rows = await db
    .select({ key: permissions.key })
    .from(users)
    .innerJoin(roles, eq(roles.id, users.roleId))
    .innerJoin(rolePermissions, eq(rolePermissions.roleId, roles.id))
    .innerJoin(permissions, eq(permissions.id, rolePermissions.permissionId))
    .where(eq(users.id, userId));

  return new Set(rows.map((row) => row.key as PermissionKey));
}

export async function userHasPermission(userId: number, key: PermissionKey): Promise<boolean> {
  const keys = await getUserPermissionKeys(userId);
  return keys.has(key);
}

export async function getRoles() {
  return db.select().from(roles).orderBy(roles.id);
}

export async function getAllPermissions() {
  const rows = await db.select().from(permissions).orderBy(permissions.id);
  return rows.map((row) => ({ ...row, key: row.key as PermissionKey }));
}

export async function getRolesWithPermissions() {
  const [allRoles, assignments] = await Promise.all([
    getRoles(),
    db
      .select({ roleId: rolePermissions.roleId, permissionKey: permissions.key })
      .from(rolePermissions)
      .innerJoin(permissions, eq(permissions.id, rolePermissions.permissionId)),
  ]);

  return allRoles.map((role) => ({
    ...role,
    permissionKeys: new Set(
      assignments.filter((a) => a.roleId === role.id).map((a) => a.permissionKey as PermissionKey),
    ),
  }));
}
