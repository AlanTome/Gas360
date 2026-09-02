export const paymentMethodTypeDefs = /* GraphQL */ `
  type PaymentMethod {
    id: Int!
    name: String!
    feePercentage: String!
    active: Boolean!
  }

  type PaymentMethodPage {
    items: [PaymentMethod!]!
    totalCount: Int!
  }

  input PaymentMethodInput {
    name: String
    feePercentage: String
  }

  type PaymentMethodPayload {
    success: Boolean!
    errors: [FieldError!]
  }

  extend type Query {
    paymentMethods(page: Int!, pageSize: Int!, search: String): PaymentMethodPage!
    activePaymentMethods: [PaymentMethod!]!
    paymentMethod(id: Int!): PaymentMethod
  }

  extend type Mutation {
    createPaymentMethod(input: PaymentMethodInput!): PaymentMethodPayload!
    updatePaymentMethod(id: Int!, input: PaymentMethodInput!): PaymentMethodPayload!
    setPaymentMethodActive(id: Int!, active: Boolean!, name: String!): Boolean!
  }
`;
