import { db } from "@/db/client";
import { users } from "@/db/schema";

/**
 * Placeholder até a autenticação existir: hoje só o proprietário usa o
 * sistema, então toda ação usa o único usuário semeado no banco.
 */
export async function getCurrentUserId(): Promise<number> {
  const [user] = await db.select({ id: users.id }).from(users).limit(1);
  if (!user) {
    throw new Error("Nenhum usuário cadastrado. Rode `npm run db:seed`.");
  }
  return user.id;
}
