import * as permissionRepository from "@/api/features/permissions/permission.repository";
import * as permissionService from "@/api/features/permissions/permission.service";
import { requireContextPermission, type GraphQLContext } from "@/api/graphql/context";
import { toFieldErrorList } from "@/api/graphql/field-errors";
import { requireActionPermission } from "@/api/lib/require-action-permission";

export const permissionResolvers = {
  Query: {
    // "roles" também alimenta o seletor de papel no formulário de usuário —
    // por isso segue com o mesmo gate de manage_users, já que só a tela de
    // usuários/permissões chama isso.
    roles: async (_: unknown, __: unknown, context: GraphQLContext) => {
      await requireContextPermission(context, "manage_users");
      return permissionRepository.getRoles();
    },
    rolesWithPermissions: async (_: unknown, __: unknown, context: GraphQLContext) => {
      await requireContextPermission(context, "manage_users");
      return permissionRepository.getRolesWithPermissions();
    },
    allPermissions: async (_: unknown, __: unknown, context: GraphQLContext) => {
      await requireContextPermission(context, "manage_users");
      return permissionRepository.getAllPermissions();
    },
  },
  Mutation: {
    // manage_users é checado aqui (no resolver), assim como acontecia na
    // Server Action original — o service não faz essa checagem sozinho.
    createRole: async (_: unknown, args: { name: string }) => {
      const currentUserId = await requireActionPermission("manage_users");
      const result = await permissionService.createRole(currentUserId, args.name);
      return result.success
        ? { success: true, errors: null }
        : { success: false, errors: toFieldErrorList(result.errors) };
    },
    deleteRole: async (_: unknown, args: { roleId: number }) => {
      const currentUserId = await requireActionPermission("manage_users");
      await permissionService.deleteRole(currentUserId, args.roleId);
      return true;
    },
    setRolePermission: async (
      _: unknown,
      args: { roleId: number; permissionId: number; enabled: boolean },
    ) => {
      const currentUserId = await requireActionPermission("manage_users");
      await permissionService.setRolePermission(currentUserId, args.roleId, args.permissionId, args.enabled);
      return true;
    },
  },
};
