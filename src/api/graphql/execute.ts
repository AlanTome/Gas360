import { graphql } from "graphql";

import { createGraphQLContext } from "./context";
import { schema } from "./schema";

// Executa uma query/mutation GraphQL em processo (sem round-trip de rede) —
// usado tanto pelos Server Components (nas páginas) quanto pelas Server
// Actions (nos formulários). O endpoint HTTP em /api/graphql usa o mesmo
// schema para expor a API pra fora da aplicação.
export async function executeGraphQL<TData = Record<string, unknown>>(
  source: string,
  variableValues?: Record<string, unknown>,
): Promise<TData> {
  const contextValue = await createGraphQLContext();
  const result = await graphql({ schema, source, variableValues, contextValue });

  if (result.errors?.length) {
    throw new Error(result.errors[0].message);
  }

  return result.data as TData;
}
