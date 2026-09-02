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

  // graphql-js monta o resultado com objetos de protótipo nulo em alguns
  // pontos internos — o React Server Components não aceita passar isso pra
  // um Client Component ("Classes or null prototypes are not supported").
  // Um round-trip por JSON é seguro aqui (o dado já é 100% serializável, é
  // exatamente o que aconteceria se isso viajasse por HTTP de verdade) e
  // garante objetos comuns.
  return JSON.parse(JSON.stringify(result.data)) as TData;
}
