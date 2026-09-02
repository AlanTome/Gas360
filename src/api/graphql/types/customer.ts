export const customerTypeDefs = /* GraphQL */ `
  type Customer {
    id: Int!
    name: String!
    phone: String
    address: String
    cpf: String
    active: Boolean!
  }

  type CustomerPage {
    items: [Customer!]!
    totalCount: Int!
  }

  input CustomerInput {
    name: String
    phone: String
    address: String
    cpf: String
  }

  type CustomerPayload {
    success: Boolean!
    errors: [FieldError!]
  }

  extend type Query {
    customers(page: Int!, pageSize: Int!, search: String): CustomerPage!
    activeCustomers: [Customer!]!
    customer(id: Int!): Customer
  }

  extend type Mutation {
    createCustomer(input: CustomerInput!): CustomerPayload!
    updateCustomer(id: Int!, input: CustomerInput!): CustomerPayload!
    setCustomerActive(id: Int!, active: Boolean!, name: String!): Boolean!
  }
`;
