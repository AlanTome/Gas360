import "dotenv/config";

import { db } from "./client";
import { users } from "./schema";

async function main() {
  const existing = await db.select().from(users).limit(1);
  if (existing.length > 0) {
    console.log("Usuário já cadastrado, nada a fazer.");
    return;
  }

  const [owner] = await db.insert(users).values({ name: "Proprietário" }).returning();
  console.log("Usuário criado:", owner);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
