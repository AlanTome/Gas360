import { boolean, numeric, pgTable, serial, timestamp, varchar } from "drizzle-orm/pg-core";

export const paymentMethods = pgTable("payment_methods", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 40 }).notNull(),
  feePercentage: numeric("fee_percentage", { precision: 5, scale: 2 }).notNull().default("0.00"),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});
