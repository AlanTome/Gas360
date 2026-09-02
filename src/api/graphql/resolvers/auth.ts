import * as authService from "@/api/features/auth/auth.service";
import { toFieldErrorList } from "@/api/graphql/field-errors";

export const authResolvers = {
  Mutation: {
    login: async (_: unknown, args: { email: unknown; password: unknown }) => {
      const result = await authService.login({ email: args.email, password: args.password });
      if (!result.success) {
        return { success: false, errors: toFieldErrorList(result.errors), userId: null, passwordChangedAt: null };
      }
      return {
        success: true,
        errors: null,
        userId: result.userId,
        passwordChangedAt: result.passwordChangedAt.toISOString(),
      };
    },
    // Sem lógica de negócio própria — o cookie e o redirect acontecem na
    // Server Action. Existe só pra a operação também aparecer no schema.
    logout: () => true,
  },
};
