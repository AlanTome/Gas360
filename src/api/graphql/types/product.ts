export const productTypeDefs = /* GraphQL */ `
  type Product {
    id: Int!
    name: String!
    sku: String
    unit: String!
    salePrice: String!
    costPrice: String
    active: Boolean!
  }

  type ProductWithStock {
    id: Int!
    name: String!
    sku: String
    unit: String!
    salePrice: String!
    costPrice: String
    active: Boolean!
    stock: Int!
  }

  type ProductPage {
    items: [ProductWithStock!]!
    totalCount: Int!
  }

  type LowStockProduct {
    id: Int!
    name: String!
    unit: String!
    stock: Int!
  }

  input ProductInput {
    name: String
    sku: String
    unit: String
    salePrice: String
    costPrice: String
  }

  type ProductPayload {
    success: Boolean!
    errors: [FieldError!]
  }

  extend type Query {
    products: [Product!]!
    activeProducts: [Product!]!
    productsWithStock(page: Int!, pageSize: Int!, search: String): ProductPage!
    product(id: Int!): Product
    lowStockProducts(threshold: Int!): [LowStockProduct!]!
  }

  extend type Mutation {
    createProduct(input: ProductInput!): ProductPayload!
    updateProduct(id: Int!, input: ProductInput!): ProductPayload!
    setProductActive(id: Int!, active: Boolean!, name: String!): Boolean!
  }
`;
