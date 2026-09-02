import * as dashboardRepository from "@/api/features/dashboard/dashboard.repository";
import { requireContextPermission, type GraphQLContext } from "@/api/graphql/context";

export const dashboardResolvers = {
  Query: {
    todayVsYesterday: async (_: unknown, __: unknown, context: GraphQLContext) => {
      await requireContextPermission(context, "view_financial");
      return dashboardRepository.getTodayVsYesterday();
    },
    dailyRevenue: async (_: unknown, args: { days: number }, context: GraphQLContext) => {
      await requireContextPermission(context, "view_financial");
      return dashboardRepository.getDailyRevenue(args.days);
    },
  },
};
