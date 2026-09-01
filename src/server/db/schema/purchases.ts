import { date, integer, numeric, pgTable, serial, timestamp, varchar } from "drizzle-orm/pg-core";

import { products } from "./products";
import { users } from "./users";

export const purchases = pgTable("purchases", {
  id: serial("id").primaryKey(),
  supplierName: varchar("supplier_name", { length: 120 }).notNull(),
  totalCost: numeric("total_cost", { precision: 12, scale: 2 }).notNull(),
  purchasedAt: date("purchased_at", { mode: "string" }).notNull(),
  userId: integer("user_id")
    .notNull()
    .references(() => users.id),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const purchaseItems = pgTable("purchase_items", {
  id: serial("id").primaryKey(),
  purchaseId: integer("purchase_id")
    .notNull()
    .references(() => purchases.id),
  productId: integer("product_id")
    .notNull()
    .references(() => products.id),
  quantity: integer("quantity").notNull(),
  unitCost: numeric("unit_cost", { precision: 10, scale: 2 }).notNull(),
});
