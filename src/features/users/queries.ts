import { eq, ilike, or, sql } from "drizzle-orm";

import { db } from "@/db/client";
import { roles, users } from "@/db/schema";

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
