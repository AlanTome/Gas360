import { userHasPermission } from "@/api/features/permissions/permission.repository";
import type { PermissionKey } from "@/api/lib/permissions";
import { getSessionUserId } from "@/api/lib/session";

export type GraphQLContext = {
  userId: number | null;
};

// Funciona tanto chamado a partir de um Route Handler (requisição HTTP real
// em /api/graphql) quanto de dentro de um Server Component/Server Action
// (execução em processo, sem round-trip de rede) — nos dois casos o Next
// dá acesso aos cookies da requisição atual.
export async function createGraphQLContext(): Promise<GraphQLContext> {
  const userId = await getSessionUserId();
  return { userId };
}

export function requireUserId(context: GraphQLContext): number {
  if (!context.userId) {
    throw new Error("Usuário não autenticado.");
  }
  return context.userId;
}

// Usado nas queries "sensíveis" (financeiro, relatórios, auditoria,
// usuários/permissões) que antes só eram protegidas pelo requirePermission()
// chamado na página. Como /api/graphql agora é um endpoint de verdade — só
// atrás do cookie de sessão no proxy, sem checagem de permissão específica —
// cada resolver sensível precisa confirmar a permissão por conta própria.
export async function requireContextPermission(
  context: GraphQLContext,
  key: PermissionKey,
): Promise<number> {
  const userId = requireUserId(context);
  const allowed = await userHasPermission(userId, key);
  if (!allowed) {
    throw new Error("Você não tem permissão para acessar isso.");
  }
  return userId;
}
