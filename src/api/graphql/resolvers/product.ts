import * as productRepository from "@/api/features/products/product.repository";
import * as productService from "@/api/features/products/product.service";
import { requireUserId, type GraphQLContext } from "@/api/graphql/context";
import { toFieldErrorList } from "@/api/graphql/field-errors";

export const productResolvers = {
  Query: {
    products: (_: unknown, __: unknown, context: GraphQLContext) => {
      requireUserId(context);
      return productRepository.getProducts();
    },
    activeProducts: (_: unknown, __: unknown, context: GraphQLContext) => {
      requireUserId(context);
      return productRepository.getActiveProducts();
    },
    productsWithStock: (
      _: unknown,
      args: { page: number; pageSize: number; search?: string | null },
      context: GraphQLContext,
    ) => {
      requireUserId(context);
      return productRepository.getProductsWithStock(args.page, args.pageSize, args.search ?? undefined);
    },
    product: (_: unknown, args: { id: number }, context: GraphQLContext) => {
      requireUserId(context);
      return productRepository.getProductById(args.id) ?? null;
    },
    lowStockProducts: (_: unknown, args: { threshold: number }, context: GraphQLContext) => {
      requireUserId(context);
      return productRepository.getLowStockProducts(args.threshold);
    },
  },
  Mutation: {
    createProduct: async (_: unknown, args: { input: unknown }, context: GraphQLContext) => {
      const userId = requireUserId(context);
      const result = await productService.createProduct(userId, args.input);
      return result.success
        ? { success: true, errors: null }
        : { success: false, errors: toFieldErrorList(result.errors) };
    },
    updateProduct: async (_: unknown, args: { id: number; input: unknown }) => {
      const result = await productService.updateProduct(args.id, args.input);
      return result.success
        ? { success: true, errors: null }
        : { success: false, errors: toFieldErrorList(result.errors) };
    },
    setProductActive: async (_: unknown, args: { id: number; active: boolean; name: string }) => {
      await productService.setProductActive(args.id, args.active, args.name);
      return true;
    },
  },
};
