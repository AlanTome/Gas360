import * as reportsRepository from "@/api/features/reports/reports.repository";
import { requireContextPermission, requireUserId, type GraphQLContext } from "@/api/graphql/context";

export const reportsResolvers = {
  Query: {
    // Sem gate de view_financial de propósito: "Produtos mais vendidos"
    // aparece pro painel inicial de qualquer usuário logado, não só de quem
    // vê financeiro (a página /reports em si já é protegida por inteiro).
    salesByProduct: async (
      _: unknown,
      args: { startDate: string; endDate: string },
      context: GraphQLContext,
    ) => {
      requireUserId(context);
      return reportsRepository.getSalesByProduct(args.startDate, args.endDate);
    },
    salesByPaymentMethod: async (
      _: unknown,
      args: { startDate: string; endDate: string },
      context: GraphQLContext,
    ) => {
      await requireContextPermission(context, "view_financial");
      return reportsRepository.getSalesByPaymentMethod(args.startDate, args.endDate);
    },
    // Idem: "Despesas do mês" aparece pra todo mundo no painel inicial.
    expensesInRange: async (
      _: unknown,
      args: { startDate: string; endDate: string },
      context: GraphQLContext,
    ) => {
      requireUserId(context);
      return reportsRepository.getExpensesInRange(args.startDate, args.endDate);
    },
  },
};
