import { createSchema } from "graphql-yoga";

import type { GraphQLContext } from "./context";
import { auditResolvers } from "./resolvers/audit";
import { authResolvers } from "./resolvers/auth";
import { customerResolvers } from "./resolvers/customer";
import { dashboardResolvers } from "./resolvers/dashboard";
import { expenseResolvers } from "./resolvers/expense";
import { financeResolvers } from "./resolvers/finance";
import { inventoryResolvers } from "./resolvers/inventory";
import { paymentMethodResolvers } from "./resolvers/payment-method";
import { permissionResolvers } from "./resolvers/permission";
import { productResolvers } from "./resolvers/product";
import { profileResolvers } from "./resolvers/profile";
import { purchaseResolvers } from "./resolvers/purchase";
import { reportsResolvers } from "./resolvers/reports";
import { saleResolvers } from "./resolvers/sale";
import { userResolvers } from "./resolvers/user";
import { auditTypeDefs } from "./types/audit";
import { authTypeDefs } from "./types/auth";
import { customerTypeDefs } from "./types/customer";
import { dashboardTypeDefs } from "./types/dashboard";
import { expenseTypeDefs } from "./types/expense";
import { financeTypeDefs } from "./types/finance";
import { inventoryTypeDefs } from "./types/inventory";
import { paymentMethodTypeDefs } from "./types/payment-method";
import { permissionTypeDefs } from "./types/permission";
import { productTypeDefs } from "./types/product";
import { profileTypeDefs } from "./types/profile";
import { purchaseTypeDefs } from "./types/purchase";
import { reportsTypeDefs } from "./types/reports";
import { saleTypeDefs } from "./types/sale";
import { sharedTypeDefs } from "./types/shared";
import { userTypeDefs } from "./types/user";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type ResolverMap = Record<string, Record<string, any>>;

function mergeResolvers(...resolverMaps: ResolverMap[]): ResolverMap {
  const merged: ResolverMap = {};
  for (const resolvers of resolverMaps) {
    for (const [typeName, fields] of Object.entries(resolvers)) {
      merged[typeName] = { ...(merged[typeName] ?? {}), ...fields };
    }
  }
  return merged;
}

export const schema = createSchema<GraphQLContext>({
  typeDefs: [
    sharedTypeDefs,
    customerTypeDefs,
    productTypeDefs,
    paymentMethodTypeDefs,
    expenseTypeDefs,
    inventoryTypeDefs,
    purchaseTypeDefs,
    saleTypeDefs,
    userTypeDefs,
    authTypeDefs,
    profileTypeDefs,
    permissionTypeDefs,
    dashboardTypeDefs,
    financeTypeDefs,
    reportsTypeDefs,
    auditTypeDefs,
  ],
  resolvers: mergeResolvers(
    customerResolvers,
    productResolvers,
    paymentMethodResolvers,
    expenseResolvers,
    inventoryResolvers,
    purchaseResolvers,
    saleResolvers,
    userResolvers,
    authResolvers,
    profileResolvers,
    permissionResolvers,
    dashboardResolvers,
    financeResolvers,
    reportsResolvers,
    auditResolvers,
  ),
});
