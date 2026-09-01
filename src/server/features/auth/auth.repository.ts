import { eq } from "drizzle-orm";

import { db } from "@/server/db/client";
import { users } from "@/server/db/schema";

export async function getUserByEmail(email: string) {
  const [user] = await db.select().from(users).where(eq(users.email, email));
  return user;
}

export async function registerFailedLoginAttempt(userId: number, attempts: number, lockedUntil: Date | null) {
  await db
    .update(users)
    .set({ failedLoginAttempts: attempts, lockedUntil })
    .where(eq(users.id, userId));
}

export async function resetFailedLoginAttempts(userId: number) {
  await db.update(users).set({ failedLoginAttempts: 0, lockedUntil: null }).where(eq(users.id, userId));
}
