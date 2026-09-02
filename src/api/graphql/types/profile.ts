export const profileTypeDefs = /* GraphQL */ `
  type Profile {
    id: Int!
    name: String!
    email: String!
    hasAvatar: Boolean!
    roleName: String!
  }

  input AvatarInput {
    base64: String!
    mimeType: String!
  }

  type ProfilePayload {
    success: Boolean!
    errors: [FieldError!]
  }

  extend type Query {
    profile(userId: Int!): Profile
  }

  extend type Mutation {
    updateProfile(name: String, avatar: AvatarInput): ProfilePayload!
  }
`;
