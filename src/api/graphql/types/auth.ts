export const authTypeDefs = /* GraphQL */ `
  type LoginPayload {
    success: Boolean!
    errors: [FieldError!]
    userId: Int
    passwordChangedAt: String
  }

  extend type Mutation {
    login(email: String, password: String, remember: Boolean): LoginPayload!
    logout: Boolean!
  }
`;
