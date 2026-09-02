import * as inventoryRepository from "@/api/features/inventory/inventory.repository";
import * as inventoryService from "@/api/features/inventory/inventory.service";
import { requireUserId, type GraphQLContext } from "@/api/graphql/context";
import { toFieldErrorList } from "@/api/graphql/field-errors";

export const inventoryResolvers = {
  Query: {
    inventoryMovements: (
      _: unknown,
      args: { page: number; pageSize: number; search?: string | null },
      context: GraphQLContext,
    ) => {
      requireUserId(context);
      return inventoryRepository.getInventoryMovements(args.page, args.pageSize, args.search ?? undefined);
    },
  },
  Mutation: {
    createInventoryAdjustment: async (_: unknown, args: { input: unknown }, context: GraphQLContext) => {
      const userId = requireUserId(context);
      const result = await inventoryService.createInventoryAdjustment(userId, args.input);
      return result.success
        ? { success: true, errors: null }
        : { success: false, errors: toFieldErrorList(result.errors) };
    },
  },
};
