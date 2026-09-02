export const inventoryTypeDefs = /* GraphQL */ `
  type InventoryMovement {
    id: Int!
    productName: String!
    type: String!
    quantity: Int!
    reason: String
    createdAt: String!
    userName: String!
  }

  type InventoryMovementPage {
    items: [InventoryMovement!]!
    totalCount: Int!
  }

  input InventoryAdjustmentInput {
    productId: String
    direction: String
    quantity: String
    reason: String
  }

  type InventoryAdjustmentPayload {
    success: Boolean!
    errors: [FieldError!]
  }

  extend type Query {
    inventoryMovements(page: Int!, pageSize: Int!, search: String): InventoryMovementPage!
  }

  extend type Mutation {
    createInventoryAdjustment(input: InventoryAdjustmentInput!): InventoryAdjustmentPayload!
  }
`;
