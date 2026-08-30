import "dotenv/config";

import { db } from "./client";
import { paymentMethods, users } from "./schema";

async function seedUser() {
  const existing = await db.select().from(users).limit(1);
  if (existing.length > 0) {
    console.log("Usuário já cadastrado, nada a fazer.");
    return;
  }

  const [owner] = await db.insert(users).values({ name: "Proprietário" }).returning();
  console.log("Usuário criado:", owner);
}

async function seedPaymentMethods() {
  const existing = await db.select().from(paymentMethods).limit(1);
  if (existing.length > 0) {
    console.log("Formas de pagamento já cadastradas, nada a fazer.");
    return;
  }

  const created = await db
    .insert(paymentMethods)
    .values([
      { name: "Dinheiro", feePercentage: "0.00" },
      { name: "Pix", feePercentage: "0.00" },
      { name: "Cartão de débito", feePercentage: "0.00" },
      { name: "Cartão de crédito", feePercentage: "0.00" },
    ])
    .returning();
  console.log(
    "Formas de pagamento criadas (ajuste as taxas de cartão quando souber os valores reais):",
    created,
  );
}

async function main() {
  await seedUser();
  await seedPaymentMethods();
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
