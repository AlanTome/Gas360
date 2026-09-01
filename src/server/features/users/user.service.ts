import { logAudit } from "@/server/lib/audit";
import { isUniqueViolation } from "@/server/lib/db-errors";
import { hashPassword } from "@/server/lib/password";

import * as userRepository from "./user.repository";
import { createUserFormSchema, updateUserFormSchema } from "./user.schema";

export type UserServiceResult =
  | { success: true }
  | { success: false; errors: Record<string, string[]> };

export async function createUser(currentUserId: number, input: unknown): Promise<UserServiceResult> {
  const result = createUserFormSchema.safeParse(input);
  if (!result.success) {
    return { success: false, errors: result.error.flatten().fieldErrors as Record<string, string[]> };
  }

  let insertedId: number;
  try {
    const inserted = await userRepository.insertUser({
      name: result.data.name,
      email: result.data.email,
      passwordHash: hashPassword(result.data.password),
      roleId: result.data.roleId,
    });
    insertedId = inserted.id;
  } catch (error) {
    if (isUniqueViolation(error)) {
      return { success: false, errors: { email: ["Já existe um usuário com este e-mail."] } };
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

  return { success: true };
}

export async function updateUser(
  currentUserId: number,
  id: number,
  input: unknown,
): Promise<UserServiceResult> {
  const result = updateUserFormSchema.safeParse(input);
  if (!result.success) {
    return { success: false, errors: result.error.flatten().fieldErrors as Record<string, string[]> };
  }

  try {
    await userRepository.updateUserRecord(id, {
      name: result.data.name,
      email: result.data.email,
      roleId: result.data.roleId,
      ...(result.data.password
        ? { passwordHash: hashPassword(result.data.password), passwordChangedAt: new Date() }
        : {}),
    });
  } catch (error) {
    if (isUniqueViolation(error)) {
      return { success: false, errors: { email: ["Já existe um usuário com este e-mail."] } };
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

  return { success: true };
}
