import { integer, pgEnum, pgTable, serial, text, timestamp, varchar } from "drizzle-orm/pg-core";

import { products } from "./products";
import { users } from "./users";

export const inventoryMovementTypeEnum = pgEnum("inventory_movement_type", [
  "purchase",
  "sale",
  "adjustment",
  "return",
]);

export const inventoryMovements = pgTable("inventory_movements", {
  id: serial("id").primaryKey(),
  productId: integer("product_id")
    .notNull()
    .references(() => products.id),
  type: inventoryMovementTypeEnum("type").notNull(),
  quantity: integer("quantity").notNull(),
  reason: text("reason"),
  referenceType: varchar("reference_type", { length: 30 }),
  referenceId: integer("reference_id"),
  userId: integer("user_id")
    .notNull()
    .references(() => users.id),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});
