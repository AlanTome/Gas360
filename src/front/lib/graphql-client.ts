"use client";

// Cliente GraphQL do navegador — chama /api/graphql via fetch de verdade,
// então aparece na aba Network do DevTools (diferente do executeGraphQL do
// servidor, que roda em processo). Usado pelas listagens e formulários.

export type GraphQLFieldError = { field: string; messages: string[] };

export class GraphQLRequestError extends Error {}

type GraphQLResponse<TData> = {
  data?: TData;
  errors?: { message: string }[];
};

export async function fetchGraphQL<TData = Record<string, unknown>>(
  query: string,
  variables?: Record<string, unknown>,
): Promise<TData> {
  const response = await fetch("/api/graphql", {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query, variables }),
  });

  const json = (await response.json()) as GraphQLResponse<TData>;

  if (json.errors?.length) {
    throw new GraphQLRequestError(json.errors[0].message);
  }

  if (json.data === undefined) {
    throw new GraphQLRequestError("Resposta inválida do servidor.");
  }

  return json.data;
}
