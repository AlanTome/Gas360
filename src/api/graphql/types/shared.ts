export const sharedTypeDefs = /* GraphQL */ `
  type FieldError {
    field: String!
    messages: [String!]!
  }

  type Query {
    _empty: Boolean
  }

  type Mutation {
    _empty: Boolean
  }
`;
