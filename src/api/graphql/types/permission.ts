export const permissionTypeDefs = /* GraphQL */ `
  type Role {
    id: Int!
    name: String!
    isSystem: Boolean!
  }

  type RoleWithPermissions {
    id: Int!
    name: String!
    isSystem: Boolean!
    permissionKeys: [String!]!
  }

  type Permission {
    id: Int!
    key: String!
    label: String!
    description: String!
  }

  type RolePayload {
    success: Boolean!
    errors: [FieldError!]
  }

  extend type Query {
    roles: [Role!]!
    rolesWithPermissions: [RoleWithPermissions!]!
    allPermissions: [Permission!]!
  }

  extend type Mutation {
    createRole(name: String!): RolePayload!
    deleteRole(roleId: Int!): Boolean!
    setRolePermission(roleId: Int!, permissionId: Int!, enabled: Boolean!): Boolean!
  }
`;
