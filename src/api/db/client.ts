import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

import * as schema from "./schema";

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL não definida");
}

const client = postgres(process.env.DATABASE_URL);

export const db = drizzle(client, { schema });

// Tipo comum entre `db` e o `tx` recebido dentro de `db.transaction(async (tx) => ...)`.
// Repositórios usam isso pra aceitar tanto uma conexão normal quanto uma transação em
// andamento, sem duplicar lógica de leitura/escrita para os dois casos.
type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0];
export type DbExecutor = typeof db | Transaction;
