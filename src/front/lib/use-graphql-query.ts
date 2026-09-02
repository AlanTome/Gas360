"use client";

import { useCallback, useEffect, useState } from "react";

import { fetchGraphQL } from "./graphql-client";

type UseGraphQLQueryResult<TData> = {
  data: TData | null;
  loading: boolean;
  error: string | null;
  refetch: () => void;
};

type UseGraphQLQueryOptions = {
  // Quando false, não busca nada (loading fica false, data fica null) — usado
  // quando a query só faz sentido pra quem tem uma permissão específica.
  enabled?: boolean;
};

// Busca dado direto do navegador (fetch real pra /api/graphql). As
// listagens usam isso no lugar do antigo fetch em processo no servidor —
// dispara de novo sempre que a query ou as variáveis mudam (ex: página,
// busca), e expõe refetch() pra recarregar depois de uma mutation.
export function useGraphQLQuery<TData>(
  query: string,
  variables: Record<string, unknown>,
  options: UseGraphQLQueryOptions = {},
): UseGraphQLQueryResult<TData> {
  const enabled = options.enabled ?? true;
  const [data, setData] = useState<TData | null>(null);
  const [loading, setLoading] = useState(enabled);
  const [error, setError] = useState<string | null>(null);

  const variablesKey = JSON.stringify(variables);

  const refetch = useCallback(() => {
    if (!enabled) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    fetchGraphQL<TData>(query, variables)
      .then((result) => setData(result))
      .catch((err) => setError(err instanceof Error ? err.message : "Erro ao carregar dados."))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, variablesKey, enabled]);

  useEffect(() => {
    // refetch() muda loading/error, mas não é uma dependência do próprio
    // efeito (só query/variablesKey/enabled são) — não entra em loop de
    // renders.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    refetch();
  }, [refetch]);

  return { data, loading, error, refetch };
}
