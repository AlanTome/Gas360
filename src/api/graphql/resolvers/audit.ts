import * as auditRepository from "@/api/features/audit/audit.repository";
import { requireContextPermission, type GraphQLContext } from "@/api/graphql/context";

export const auditResolvers = {
  Query: {
    auditLogs: async (
      _: unknown,
      args: { page: number; pageSize: number; search?: string | null },
      context: GraphQLContext,
    ) => {
      await requireContextPermission(context, "view_audit");
      return auditRepository.getAuditLogs(args.page, args.pageSize, args.search ?? undefined);
    },
  },
};
