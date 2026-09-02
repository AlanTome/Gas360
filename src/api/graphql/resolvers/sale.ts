import * as customerRepository from "@/api/features/customers/customer.repository";
import * as saleRepository from "@/api/features/sales/sale.repository";
import * as saleService from "@/api/features/sales/sale.service";
import { requireUserId, type GraphQLContext } from "@/api/graphql/context";
import { toFieldErrorList } from "@/api/graphql/field-errors";

type SaleRow = { customerId: number | null };

export const saleResolvers = {
  Sale: {
    customer: (parent: SaleRow) =>
      parent.customerId ? customerRepository.getCustomerById(parent.customerId) : null,
  },
  Query: {
    sales: (_: unknown, args: { page: number; pageSize: number; search?: string | null }) =>
      saleRepository.getSales(args.page, args.pageSize, args.search ?? undefined),
    recentSales: (_: unknown, args: { limit: number }) => saleRepository.getRecentSales(args.limit),
    sale: (_: unknown, args: { id: number }) => saleRepository.getSaleById(args.id) ?? null,
    saleItems: (_: unknown, args: { saleId: number }) => saleRepository.getSaleItems(args.saleId),
    salePayment: (_: unknown, args: { saleId: number }) => saleRepository.getSalePayment(args.saleId) ?? null,
  },
  Mutation: {
    createSale: async (_: unknown, args: { input: unknown }, context: GraphQLContext) => {
      const userId = requireUserId(context);
      const result = await saleService.createSale(userId, args.input);
      return result.success
        ? { success: true, errors: null }
        : { success: false, errors: toFieldErrorList(result.errors) };
    },
    cancelSale: async (_: unknown, args: { id: number }) => {
      await saleService.cancelSale(args.id);
      return true;
    },
  },
};
