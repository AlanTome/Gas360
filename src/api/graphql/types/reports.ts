export const reportsTypeDefs = /* GraphQL */ `
  type SalesByProduct {
    productId: Int!
    productName: String!
    quantity: Int!
    revenue: Float!
  }

  type SalesByPaymentMethod {
    paymentMethodId: Int!
    paymentMethodName: String!
    quantity: Int!
    total: Float!
  }

  extend type Query {
    salesByProduct(startDate: String!, endDate: String!): [SalesByProduct!]!
    salesByPaymentMethod(startDate: String!, endDate: String!): [SalesByPaymentMethod!]!
    expensesInRange(startDate: String!, endDate: String!): [Expense!]!
  }
`;
