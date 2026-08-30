import { desc, eq } from "drizzle-orm";

import { db } from "@/db/client";
import { products } from "@/db/schema";

export async function getProducts() {
  return db.select().from(products).orderBy(desc(products.active), products.name);
}

export async function getProductById(id: number) {
  const [product] = await db.select().from(products).where(eq(products.id, id));
  return product;
}
