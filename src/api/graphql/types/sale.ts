export const saleTypeDefs = /* GraphQL */ `
  type Sale {
    id: Int!
    status: String!
    totalAmount: String!
    soldAt: String!
    paymentMethodName: String
    customerName: String
    # Só resolve de verdade quando o registro vem de "sale" (getSaleById);
    # nas listagens (sales/recentSales) o campo simplesmente não é pedido.
    customer: Customer
  }

  type SalePage {
    items: [Sale!]!
    totalCount: Int!
  }

  type SaleItem {
    id: Int!
    productName: String!
    quantity: Int!
    unitPrice: String!
  }

  type SalePayment {
    id: Int!
    amount: String!
    feeAmount: String
    paymentMethodName: String!
  }

  input SaleInput {
    soldAt: String
    paymentMethodId: String
    customerId: String
    items: String
  }

  type SalePayload {
    success: Boolean!
    errors: [FieldError!]
  }

  extend type Query {
    sales(page: Int!, pageSize: Int!, search: String): SalePage!
    recentSales(limit: Int!): [Sale!]!
    sale(id: Int!): Sale
    saleItems(saleId: Int!): [SaleItem!]!
    salePayment(saleId: Int!): SalePayment
  }

  extend type Mutation {
    createSale(input: SaleInput!): SalePayload!
    cancelSale(id: Int!): Boolean!
  }
`;
