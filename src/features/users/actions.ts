"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

import { db } from "@/db/client";
import { users } from "@/db/schema";
import { logAudit } from "@/lib/audit";
import { isUniqueViolation } from "@/lib/db-errors";
import { hashPassword } from "@/lib/password";
import { redirectWithToast } from "@/lib/redirect-with-toast";
import { requireActionPermission } from "@/lib/require-action-permission";

import { createUserFormSchema, updateUserFormSchema } from "./schema";

export type UserFormState = {
  errors?: Record<string, string[]>;
};

export async function createUser(
  _prevState: UserFormState,
  formData: FormData,
): Promise<UserFormState> {
  const currentUserId = await requireActionPermission("manage_users");

  const result = createUserFormSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
    roleId: formData.get("roleId"),
  });

  if (!result.success) {
    return { errors: result.error.flatten().fieldErrors as Record<string, string[]> };
  }

  let insertedId: number;
  try {
    const [inserted] = await db
      .insert(users)
      .values({
        name: result.data.name,
        email: result.data.email,
        passwordHash: hashPassword(result.data.password),
        roleId: result.data.roleId,
      })
      .returning({ id: users.id });
    insertedId = inserted.id;
  } catch (error) {
    if (isUniqueViolation(error)) {
      return { errors: { email: ["Já existe um usuário com este e-mail."] } };
    }
    throw error;
  }

  await logAudit({
    userId: currentUserId,
    action: "create",
    entityType: "user",
    entityId: insertedId,
    description: `Usuário "${result.data.name}" cadastrado`,
  });

  revalidatePath("/users");
  redirectWithToast("/users", "Usuário criado com sucesso!");
}

export async function updateUser(
  id: number,
  _prevState: UserFormState,
  formData: FormData,
): Promise<UserFormState> {
  const currentUserId = await requireActionPermission("manage_users");

  const result = updateUserFormSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    roleId: formData.get("roleId"),
    password: formData.get("password"),
  });

  if (!result.success) {
    return { errors: result.error.flatten().fieldErrors as Record<string, string[]> };
  }

  try {
    await db
      .update(users)
      .set({
        name: result.data.name,
        email: result.data.email,
        roleId: result.data.roleId,
        ...(result.data.password ? { passwordHash: hashPassword(result.data.password) } : {}),
      })
      .where(eq(users.id, id));
  } catch (error) {
    if (isUniqueViolation(error)) {
      return { errors: { email: ["Já existe um usuário com este e-mail."] } };
    }
    throw error;
  }

  await logAudit({
    userId: currentUserId,
    action: "update",
    entityType: "user",
    entityId: id,
    description: `Usuário "${result.data.name}" atualizado`,
  });

  revalidatePath("/users");
  redirectWithToast("/users", "Usuário atualizado com sucesso!");
}
