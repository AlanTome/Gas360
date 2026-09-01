import { and, eq, sql } from "drizzle-orm";

import { db } from "@/server/db/client";
import { permissions, rolePermissions, roles, users } from "@/server/db/schema";
import type { PermissionKey } from "@/server/lib/permissions";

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

export async function getRoleById(roleId: number) {
  const [role] = await db.select().from(roles).where(eq(roles.id, roleId));
  return role;
}

export async function getAllPermissions() {
  const rows = await db.select().from(permissions).orderBy(permissions.id);
  return rows.map((row) => ({ ...row, key: row.key as PermissionKey }));
}

export async function getPermissionById(permissionId: number) {
  const [permission] = await db.select().from(permissions).where(eq(permissions.id, permissionId));
  return permission;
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

export async function countUsersWithRole(roleId: number) {
  const [{ count }] = await db
    .select({ count: sql<number>`count(*)`.mapWith(Number) })
    .from(users)
    .where(eq(users.roleId, roleId));
  return count;
}

export async function insertRole(name: string) {
  const [inserted] = await db.insert(roles).values({ name }).returning({ id: roles.id });
  return inserted;
}

export async function deleteRoleRecord(roleId: number) {
  await db.delete(roles).where(eq(roles.id, roleId));
}

export async function grantRolePermission(roleId: number, permissionId: number) {
  await db.insert(rolePermissions).values({ roleId, permissionId }).onConflictDoNothing();
}

export async function revokeRolePermission(roleId: number, permissionId: number) {
  await db
    .delete(rolePermissions)
    .where(and(eq(rolePermissions.roleId, roleId), eq(rolePermissions.permissionId, permissionId)));
}
