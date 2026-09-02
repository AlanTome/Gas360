import { createYoga } from "graphql-yoga";
import type { NextRequest } from "next/server";

import { createGraphQLContext } from "@/api/graphql/context";
import { schema } from "@/api/graphql/schema";

const { handleRequest } = createYoga({
  schema,
  context: () => createGraphQLContext(),
  graphqlEndpoint: "/api/graphql",
  fetchAPI: { Response },
});

async function handler(request: NextRequest) {
  return handleRequest(request, {});
}

export { handler as GET, handler as OPTIONS, handler as POST };
