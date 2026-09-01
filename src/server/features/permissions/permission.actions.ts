"use server";

import { revalidatePath } from "next/cache";

import { requireActionPermission } from "@/server/lib/require-action-permission";

import * as permissionService from "./permission.service";

export type RoleFormState = {
  errors?: Record<string, string[]>;
};

export async function createRole(
  _prevState: RoleFormState,
  formData: FormData,
): Promise<RoleFormState> {
  const currentUserId = await requireActionPermission("manage_users");

  const result = await permissionService.createRole(currentUserId, formData.get("name"));
  if (!result.success) {
    return { errors: result.errors };
  }

  revalidatePath("/permissions");
  return {};
}

export async function deleteRole(roleId: number): Promise<void> {
  const currentUserId = await requireActionPermission("manage_users");
  await permissionService.deleteRole(currentUserId, roleId);
  revalidatePath("/permissions");
}

export async function setRolePermission(
  roleId: number,
  permissionId: number,
  enabled: boolean,
): Promise<void> {
  const currentUserId = await requireActionPermission("manage_users");
  await permissionService.setRolePermission(currentUserId, roleId, permissionId, enabled);
  revalidatePath("/permissions");
  revalidatePath("/", "layout");
}
