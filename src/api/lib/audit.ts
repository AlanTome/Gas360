import type { db as Database } from "@/api/db/client";
import { db } from "@/api/db/client";
import { auditLogs } from "@/api/db/schema";

type AuditAction = "create" | "update" | "activate" | "deactivate" | "cancel";

type LogAuditParams = {
  userId: number;
  action: AuditAction;
  entityType: string;
  entityId?: number;
  description: string;
};

export async function logAudit(
  params: LogAuditParams,
  executor: Pick<typeof Database, "insert"> = db,
): Promise<void> {
  await executor.insert(auditLogs).values({
    userId: params.userId,
    action: params.action,
    entityType: params.entityType,
    entityId: params.entityId ?? null,
    description: params.description,
  });
}
