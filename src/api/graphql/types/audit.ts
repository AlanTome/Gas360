export const auditTypeDefs = /* GraphQL */ `
  type AuditLog {
    id: Int!
    action: String!
    entityType: String!
    entityId: Int
    description: String!
    createdAt: String!
    userName: String!
  }

  type AuditLogPage {
    items: [AuditLog!]!
    totalCount: Int!
  }

  extend type Query {
    auditLogs(page: Int!, pageSize: Int!, search: String): AuditLogPage!
  }
`;
