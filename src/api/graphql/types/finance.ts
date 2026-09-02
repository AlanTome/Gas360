export const financeTypeDefs = /* GraphQL */ `
  type FinancialSummary {
    revenue: Float!
    knownCostRevenue: Float!
    unknownCostRevenue: Float!
    unknownCostItemsCount: Int!
    cogs: Float!
    grossProfit: Float!
    expensesTotal: Float!
    netProfit: Float!
    cardFeesTotal: Float!
  }

  type MonthlySummary {
    revenue: Float!
    knownCostRevenue: Float!
    unknownCostRevenue: Float!
    unknownCostItemsCount: Int!
    cogs: Float!
    grossProfit: Float!
    expensesTotal: Float!
    netProfit: Float!
    cardFeesTotal: Float!
    year: Int!
    month: Int!
    label: String!
  }

  extend type Query {
    financialSummary(startDate: String!, endDate: String!): FinancialSummary!
    monthlySummaries(monthsCount: Int!, referenceYear: Int!, referenceMonth: Int!): [MonthlySummary!]!
  }
`;
