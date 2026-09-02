export const expenseTypeDefs = /* GraphQL */ `
  type Expense {
    id: Int!
    description: String!
    amount: String!
    expenseDate: String!
    active: Boolean!
  }

  type ExpensePage {
    items: [Expense!]!
    totalCount: Int!
  }

  input ExpenseInput {
    description: String
    amount: String
    expenseDate: String
  }

  type ExpensePayload {
    success: Boolean!
    errors: [FieldError!]
  }

  extend type Query {
    expenses(page: Int!, pageSize: Int!, search: String): ExpensePage!
    expense(id: Int!): Expense
  }

  extend type Mutation {
    createExpense(input: ExpenseInput!): ExpensePayload!
    updateExpense(id: Int!, input: ExpenseInput!): ExpensePayload!
    setExpenseActive(id: Int!, active: Boolean!, description: String!): Boolean!
  }
`;
