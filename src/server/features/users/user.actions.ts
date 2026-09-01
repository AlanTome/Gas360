"use server";

import { revalidatePath } from "next/cache";

import { requireActionPermission } from "@/server/lib/require-action-permission";

import * as userService from "./user.service";

export type UserFormState = {
  errors?: Record<string, string[]>;
  success?: boolean;
};

export async function createUser(
  _prevState: UserFormState,
  formData: FormData,
): Promise<UserFormState> {
  const currentUserId = await requireActionPermission("manage_users");

  const result = await userService.createUser(currentUserId, {
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
    roleId: formData.get("roleId"),
  });

  if (!result.success) {
    return { errors: result.errors };
  }

  revalidatePath("/users");
  return { success: true };
}

export async function updateUser(
  id: number,
  _prevState: UserFormState,
  formData: FormData,
): Promise<UserFormState> {
  const currentUserId = await requireActionPermission("manage_users");

  const result = await userService.updateUser(currentUserId, id, {
    name: formData.get("name"),
    email: formData.get("email"),
    roleId: formData.get("roleId"),
    password: formData.get("password"),
  });

  if (!result.success) {
    return { errors: result.errors };
  }

  revalidatePath("/users");
  return { success: true };
}
