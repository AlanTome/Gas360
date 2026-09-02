import * as purchaseRepository from "@/api/features/purchases/purchase.repository";
import * as purchaseService from "@/api/features/purchases/purchase.service";
import { requireUserId, type GraphQLContext } from "@/api/graphql/context";
import { toFieldErrorList } from "@/api/graphql/field-errors";

export const purchaseResolvers = {
  Query: {
    purchases: (
      _: unknown,
      args: { page: number; pageSize: number; search?: string | null },
      context: GraphQLContext,
    ) => {
      requireUserId(context);
      return purchaseRepository.getPurchases(args.page, args.pageSize, args.search ?? undefined);
    },
    purchase: (_: unknown, args: { id: number }, context: GraphQLContext) => {
      requireUserId(context);
      return purchaseRepository.getPurchaseById(args.id) ?? null;
    },
    purchaseItems: (_: unknown, args: { purchaseId: number }, context: GraphQLContext) => {
      requireUserId(context);
      return purchaseRepository.getPurchaseItems(args.purchaseId);
    },
  },
  Mutation: {
    createPurchase: async (_: unknown, args: { input: unknown }, context: GraphQLContext) => {
      const userId = requireUserId(context);
      const result = await purchaseService.createPurchase(userId, args.input);
      return result.success
        ? { success: true, errors: null, purchaseId: result.purchaseId }
        : { success: false, errors: toFieldErrorList(result.errors), purchaseId: null };
    },
  },
};
