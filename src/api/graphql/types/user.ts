export const userTypeDefs = /* GraphQL */ `
  type UserSummary {
    id: Int!
    name: String!
    email: String!
    roleId: Int!
    roleName: String!
  }

  type UserDetail {
    id: Int!
    name: String!
    email: String!
    roleId: Int!
  }

  type UserPage {
    items: [UserSummary!]!
    totalCount: Int!
  }

  input CreateUserInput {
    name: String
    email: String
    password: String
    roleId: String
  }

  input UpdateUserInput {
    name: String
    email: String
    roleId: String
    password: String
  }

  type UserPayload {
    success: Boolean!
    errors: [FieldError!]
  }

  extend type Query {
    users(page: Int!, pageSize: Int!, search: String): UserPage!
    user(id: Int!): UserDetail
  }

  extend type Mutation {
    createUser(input: CreateUserInput!): UserPayload!
    updateUser(id: Int!, input: UpdateUserInput!): UserPayload!
  }
`;
