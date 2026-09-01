import { logAudit } from "@/server/lib/audit";
import { isUniqueViolation } from "@/server/lib/db-errors";

import * as permissionRepository from "./permission.repository";
import { roleNameSchema } from "./permission.schema";

export type RoleServiceResult = { success: true } | { success: false; errors: Record<string, string[]> };

export async function createRole(currentUserId: number, input: unknown): Promise<RoleServiceResult> {
  const result = roleNameSchema.safeParse(input);
  if (!result.success) {
    return { success: false, errors: { name: result.error.flatten().formErrors } };
  }

  let insertedId: number;
  try {
    const inserted = await permissionRepository.insertRole(result.data);
    insertedId = inserted.id;
  } catch (error) {
    if (isUniqueViolation(error)) {
      return { success: false, errors: { name: ["Já existe um papel com este nome."] } };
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

  return { success: true };
}

export async function deleteRole(currentUserId: number, roleId: number): Promise<void> {
  const role = await permissionRepository.getRoleById(roleId);
  if (!role) return;
  if (role.isSystem) {
    throw new Error("Não é possível excluir um papel padrão do sistema.");
  }

  const usersWithRole = await permissionRepository.countUsersWithRole(roleId);
  if (usersWithRole > 0) {
    throw new Error("Não é possível excluir um papel em uso por usuários.");
  }

  await permissionRepository.deleteRoleRecord(roleId);

  await logAudit({
    userId: currentUserId,
    action: "update",
    entityType: "role",
    entityId: roleId,
    description: `Papel "${role.name}" excluído`,
  });
}

export async function setRolePermission(
  currentUserId: number,
  roleId: number,
  permissionId: number,
  enabled: boolean,
): Promise<void> {
  const role = await permissionRepository.getRoleById(roleId);
  if (role?.isSystem && role.name === "Administrador") {
    throw new Error("O papel Administrador sempre tem todas as permissões.");
  }

  if (enabled) {
    await permissionRepository.grantRolePermission(roleId, permissionId);
  } else {
    await permissionRepository.revokeRolePermission(roleId, permissionId);
  }

  const permission = await permissionRepository.getPermissionById(permissionId);

  await logAudit({
    userId: currentUserId,
    action: "update",
    entityType: "role",
    entityId: roleId,
    description: `Permissão "${permission?.label ?? permissionId}" ${enabled ? "concedida ao" : "removida do"} papel "${role?.name ?? roleId}"`,
  });
}
