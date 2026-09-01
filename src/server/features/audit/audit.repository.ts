import { desc, eq, ilike, or, sql } from "drizzle-orm";

import { db } from "@/server/db/client";
import { auditLogs, users } from "@/server/db/schema";

export async function getAuditLogs(page: number, pageSize: number, search?: string) {
  const filter = search
    ? or(ilike(auditLogs.description, `%${search}%`), ilike(users.name, `%${search}%`))
    : undefined;

  const [{ count: totalCount }] = await db
    .select({ count: sql<number>`count(*)`.mapWith(Number) })
    .from(auditLogs)
    .innerJoin(users, eq(users.id, auditLogs.userId))
    .where(filter);

  const items = await db
    .select({
      id: auditLogs.id,
      action: auditLogs.action,
      entityType: auditLogs.entityType,
      entityId: auditLogs.entityId,
      description: auditLogs.description,
      createdAt: auditLogs.createdAt,
      userName: users.name,
    })
    .from(auditLogs)
    .innerJoin(users, eq(users.id, auditLogs.userId))
    .where(filter)
    .orderBy(desc(auditLogs.createdAt), desc(auditLogs.id))
    .limit(pageSize)
    .offset((page - 1) * pageSize);

  return { items, totalCount };
}
