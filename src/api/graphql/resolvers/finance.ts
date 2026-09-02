import * as financeRepository from "@/api/features/finance/finance.repository";
import { requireContextPermission, type GraphQLContext } from "@/api/graphql/context";

export const financeResolvers = {
  Query: {
    financialSummary: async (
      _: unknown,
      args: { startDate: string; endDate: string },
      context: GraphQLContext,
    ) => {
      await requireContextPermission(context, "view_financial");
      return financeRepository.getFinancialSummary(args.startDate, args.endDate);
    },
    monthlySummaries: async (
      _: unknown,
      args: { monthsCount: number; referenceYear: number; referenceMonth: number },
      context: GraphQLContext,
    ) => {
      await requireContextPermission(context, "view_financial");
      return financeRepository.getMonthlySummaries(args.monthsCount, args.referenceYear, args.referenceMonth);
    },
  },
};
