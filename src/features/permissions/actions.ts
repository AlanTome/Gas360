"use server";

import { and, eq, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";

import { db } from "@/db/client";
import { permissions, rolePermissions, roles, users } from "@/db/schema";
import { logAudit } from "@/lib/audit";
import { isUniqueViolation } from "@/lib/db-errors";
import { requireActionPermission } from "@/lib/require-action-permission";

const roleNameSchema = z.string().trim().min(1, "Informe o nome do papel").max(80, "Nome muito longo");

export type RoleFormState = {
  errors?: Record<string, string[]>;
};

export async function createRole(
  _prevState: RoleFormState,
  formData: FormData,
): Promise<RoleFormState> {
  const currentUserId = await requireActionPermission("manage_users");

  const result = roleNameSchema.safeParse(formData.get("name"));
  if (!result.success) {
    return { errors: { name: result.error.flatten().formErrors } };
  }

  let insertedId: number;
  try {
    const [inserted] = await db
      .insert(roles)
      .values({ name: result.data })
      .returning({ id: roles.id });
    insertedId = inserted.id;
  } catch (error) {
    if (isUniqueViolation(error)) {
      return { errors: { name: ["Já existe um papel com este nome."] } };
    }
    throw error;
  }

  await logAudit({
    userId: currentUserId,
    action: "create",
    entityType: "role",
    entityId: insertedId,
    description: `Papel "${result.data}" criado`,
  });

  revalidatePath("/permissions");
  return {};
}

export async function deleteRole(roleId: number): Promise<void> {
  const currentUserId = await requireActionPermission("manage_users");

  const [role] = await db.select().from(roles).where(eq(roles.id, roleId));
  if (!role) return;
  if (role.isSystem) {
    throw new Error("Não é possível excluir um papel padrão do sistema.");
  }

  const [{ count }] = await db
    .select({ count: sql<number>`count(*)`.mapWith(Number) })
    .from(users)
    .where(eq(users.roleId, roleId));
  if (count > 0) {
    throw new Error("Não é possível excluir um papel em uso por usuários.");
  }

  await db.delete(roles).where(eq(roles.id, roleId));

  await logAudit({
    userId: currentUserId,
    action: "update",
    entityType: "role",
    entityId: roleId,
    description: `Papel "${role.name}" excluído`,
  });

  revalidatePath("/permissions");
}

export async function setRolePermission(
  roleId: number,
  permissionId: number,
  enabled: boolean,
): Promise<void> {
  const currentUserId = await requireActionPermission("manage_users");

  const [role] = await db.select().from(roles).where(eq(roles.id, roleId));
  if (role?.isSystem && role.name === "Administrador") {
    throw new Error("O papel Administrador sempre tem todas as permissões.");
  }

  if (enabled) {
    await db.insert(rolePermissions).values({ roleId, permissionId }).onConflictDoNothing();
  } else {
    await db
      .delete(rolePermissions)
      .where(and(eq(rolePermissions.roleId, roleId), eq(rolePermissions.permissionId, permissionId)));
  }

  const [permission] = await db.select().from(permissions).where(eq(permissions.id, permissionId));

  await logAudit({
    userId: currentUserId,
    action: "update",
    entityType: "role",
    entityId: roleId,
    description: `Permissão "${permission?.label ?? permissionId}" ${enabled ? "concedida ao" : "removida do"} papel "${role?.name ?? roleId}"`,
  });

  revalidatePath("/permissions");
  revalidatePath("/", "layout");
}
