import * as paymentMethodRepository from "@/api/features/payments/payment-method.repository";
import * as paymentMethodService from "@/api/features/payments/payment-method.service";
import { requireUserId, type GraphQLContext } from "@/api/graphql/context";
import { toFieldErrorList } from "@/api/graphql/field-errors";

export const paymentMethodResolvers = {
  Query: {
    paymentMethods: (
      _: unknown,
      args: { page: number; pageSize: number; search?: string | null },
      context: GraphQLContext,
    ) => {
      requireUserId(context);
      return paymentMethodRepository.getPaymentMethods(args.page, args.pageSize, args.search ?? undefined);
    },
    activePaymentMethods: (_: unknown, __: unknown, context: GraphQLContext) => {
      requireUserId(context);
      return paymentMethodRepository.getActivePaymentMethods();
    },
    paymentMethod: (_: unknown, args: { id: number }, context: GraphQLContext) => {
      requireUserId(context);
      return paymentMethodRepository.getPaymentMethodById(args.id) ?? null;
    },
  },
  Mutation: {
    createPaymentMethod: async (_: unknown, args: { input: unknown }, context: GraphQLContext) => {
      const userId = requireUserId(context);
      const result = await paymentMethodService.createPaymentMethod(userId, args.input);
      return result.success
        ? { success: true, errors: null }
        : { success: false, errors: toFieldErrorList(result.errors) };
    },
    updatePaymentMethod: async (_: unknown, args: { id: number; input: unknown }) => {
      const result = await paymentMethodService.updatePaymentMethod(args.id, args.input);
      return result.success
        ? { success: true, errors: null }
        : { success: false, errors: toFieldErrorList(result.errors) };
    },
    setPaymentMethodActive: async (_: unknown, args: { id: number; active: boolean; name: string }) => {
      await paymentMethodService.setPaymentMethodActive(args.id, args.active, args.name);
      return true;
    },
  },
};
