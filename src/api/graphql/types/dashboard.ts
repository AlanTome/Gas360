export const dashboardTypeDefs = /* GraphQL */ `
  type DaySummary {
    date: String!
    revenue: Float!
    netProfit: Float!
    salesCount: Int!
    averageTicket: Float!
  }

  type TodayVsYesterday {
    today: DaySummary!
    yesterday: DaySummary!
  }

  type DailyRevenuePoint {
    date: String!
    revenue: Float!
  }

  extend type Query {
    todayVsYesterday: TodayVsYesterday!
    dailyRevenue(days: Int!): [DailyRevenuePoint!]!
  }
`;
