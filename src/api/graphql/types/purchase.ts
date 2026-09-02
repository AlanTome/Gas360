export const purchaseTypeDefs = /* GraphQL */ `
  type Purchase {
    id: Int!
    supplierName: String!
    purchasedAt: String!
    totalCost: String!
    itemCount: Int!
  }

  type PurchasePage {
    items: [Purchase!]!
    totalCount: Int!
  }

  type PurchaseItem {
    id: Int!
    productName: String!
    quantity: Int!
    unitCost: String!
  }

  input PurchaseInput {
    supplierName: String
    purchasedAt: String
    items: String
  }

  type PurchasePayload {
    success: Boolean!
    errors: [FieldError!]
    purchaseId: Int
  }

  extend type Query {
    purchases(page: Int!, pageSize: Int!, search: String): PurchasePage!
    purchase(id: Int!): Purchase
    purchaseItems(purchaseId: Int!): [PurchaseItem!]!
  }

  extend type Mutation {
    createPurchase(input: PurchaseInput!): PurchasePayload!
  }
`;
