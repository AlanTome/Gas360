import * as userRepository from "@/api/features/users/user.repository";
import * as userService from "@/api/features/users/user.service";
import { requireContextPermission, type GraphQLContext } from "@/api/graphql/context";
import { toFieldErrorList } from "@/api/graphql/field-errors";
import { requireActionPermission } from "@/api/lib/require-action-permission";

export const userResolvers = {
  Query: {
    users: async (
      _: unknown,
      args: { page: number; pageSize: number; search?: string | null },
      context: GraphQLContext,
    ) => {
      await requireContextPermission(context, "manage_users");
      return userRepository.getUsers(args.page, args.pageSize, args.search ?? undefined);
    },
    user: async (_: unknown, args: { id: number }, context: GraphQLContext) => {
      await requireContextPermission(context, "manage_users");
      return (await userRepository.getUserById(args.id)) ?? null;
    },
  },
  Mutation: {
    // manage_users é checado aqui (no resolver) e não dentro do service, pra
    // manter o mesmo ponto onde a checagem acontecia na Server Action original.
    createUser: async (_: unknown, args: { input: unknown }) => {
      const currentUserId = await requireActionPermission("manage_users");
      const result = await userService.createUser(currentUserId, args.input);
      return result.success
        ? { success: true, errors: null }
        : { success: false, errors: toFieldErrorList(result.errors) };
    },
    updateUser: async (_: unknown, args: { id: number; input: unknown }) => {
      const currentUserId = await requireActionPermission("manage_users");
      const result = await userService.updateUser(currentUserId, args.id, args.input);
      return result.success
        ? { success: true, errors: null }
        : { success: false, errors: toFieldErrorList(result.errors) };
    },
  },
};
