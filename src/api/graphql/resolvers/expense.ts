import * as expenseRepository from "@/api/features/expenses/expense.repository";
import * as expenseService from "@/api/features/expenses/expense.service";
import { requireUserId, type GraphQLContext } from "@/api/graphql/context";
import { toFieldErrorList } from "@/api/graphql/field-errors";

export const expenseResolvers = {
  Query: {
    expenses: (
      _: unknown,
      args: { page: number; pageSize: number; search?: string | null },
      context: GraphQLContext,
    ) => {
      requireUserId(context);
      return expenseRepository.getExpenses(args.page, args.pageSize, args.search ?? undefined);
    },
    expense: (_: unknown, args: { id: number }, context: GraphQLContext) => {
      requireUserId(context);
      return expenseRepository.getExpenseById(args.id) ?? null;
    },
  },
  Mutation: {
    createExpense: async (_: unknown, args: { input: unknown }, context: GraphQLContext) => {
      const userId = requireUserId(context);
      const result = await expenseService.createExpense(userId, args.input);
      return result.success
        ? { success: true, errors: null }
        : { success: false, errors: toFieldErrorList(result.errors) };
    },
    updateExpense: async (_: unknown, args: { id: number; input: unknown }, context: GraphQLContext) => {
      const userId = requireUserId(context);
      const result = await expenseService.updateExpense(userId, args.id, args.input);
      return result.success
        ? { success: true, errors: null }
        : { success: false, errors: toFieldErrorList(result.errors) };
    },
    setExpenseActive: async (_: unknown, args: { id: number; active: boolean; description: string }) => {
      await expenseService.setExpenseActive(args.id, args.active, args.description);
      return true;
    },
  },
};
