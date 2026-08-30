import { date, integer, numeric, pgEnum, pgTable, serial, timestamp } from "drizzle-orm/pg-core";

import { customers } from "./customers";
import { paymentMethods } from "./payment-methods";
import { products } from "./products";
import { users } from "./users";

export const saleStatusEnum = pgEnum("sale_status", ["completed", "cancelled"]);

export const sales = pgTable("sales", {
  id: serial("id").primaryKey(),
  status: saleStatusEnum("status").notNull().default("completed"),
  totalAmount: numeric("total_amount", { precision: 12, scale: 2 }).notNull(),
  soldAt: date("sold_at", { mode: "string" }).notNull(),
  customerId: integer("customer_id").references(() => customers.id),
  userId: integer("user_id")
    .notNull()
    .references(() => users.id),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const saleItems = pgTable("sale_items", {
  id: serial("id").primaryKey(),
  saleId: integer("sale_id")
    .notNull()
    .references(() => sales.id),
  productId: integer("product_id")
    .notNull()
    .references(() => products.id),
  quantity: integer("quantity").notNull(),
  unitPrice: numeric("unit_price", { precision: 10, scale: 2 }).notNull(),
  unitCostAtSale: numeric("unit_cost_at_sale", { precision: 10, scale: 2 }),
});

export const salePayments = pgTable("sale_payments", {
  id: serial("id").primaryKey(),
  saleId: integer("sale_id")
    .notNull()
    .references(() => sales.id),
  paymentMethodId: integer("payment_method_id")
    .notNull()
    .references(() => paymentMethods.id),
  amount: numeric("amount", { precision: 10, scale: 2 }).notNull(),
  feeAmount: numeric("fee_amount", { precision: 10, scale: 2 }),
  paidAt: timestamp("paid_at", { withTimezone: true }).notNull().defaultNow(),
});
