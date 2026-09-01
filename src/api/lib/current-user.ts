import { getSessionUserId } from "@/api/lib/session";

export async function getCurrentUserId(): Promise<number> {
  const userId = await getSessionUserId();
  if (!userId) {
    throw new Error("Usuário não autenticado.");
  }
  return userId;
}
