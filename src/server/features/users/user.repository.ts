import { eq, ilike, or, sql } from "drizzle-orm";

import { db } from "@/server/db/client";
import { roles, users } from "@/server/db/schema";

export async function getUsers(page: number, pageSize: number, search?: string) {
  const filter = search
    ? or(ilike(users.name, `%${search}%`), ilike(users.email, `%${search}%`))
    : undefined;

  const [{ count: totalCount }] = await db
    .select({ count: sql<number>`count(*)`.mapWith(Number) })
    .from(users)
    .where(filter);

  const items = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      roleId: users.roleId,
      roleName: roles.name,
    })
    .from(users)
    .innerJoin(roles, eq(roles.id, users.roleId))
    .where(filter)
    .orderBy(users.name)
    .limit(pageSize)
    .offset((page - 1) * pageSize);

  return { items, totalCount };
}

export async function getUserById(id: number) {
  const [user] = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      roleId: users.roleId,
    })
    .from(users)
    .where(eq(users.id, id));
  return user;
}

export async function insertUser(data: {
  name: string;
  email: string;
  passwordHash: string;
  roleId: number;
}) {
  const [inserted] = await db.insert(users).values(data).returning({ id: users.id });
  return inserted;
}

export async function updateUserRecord(
  id: number,
  data: {
    name: string;
    email: string;
    roleId: number;
    passwordHash?: string;
    passwordChangedAt?: Date;
  },
) {
  await db
    .update(users)
    .set({
      name: data.name,
      email: data.email,
      roleId: data.roleId,
      ...(data.passwordHash
        ? { passwordHash: data.passwordHash, passwordChangedAt: data.passwordChangedAt }
        : {}),
    })
    .where(eq(users.id, id));
}
