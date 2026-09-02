import * as authService from "@/api/features/auth/auth.service";
import { toFieldErrorList } from "@/api/graphql/field-errors";
import { clearSessionCookie, setSessionCookie } from "@/api/lib/session";

export const authResolvers = {
  Mutation: {
    // Autentica E já estabelece a sessão (cookie httpOnly) aqui dentro do
    // resolver — funciona tanto chamado via HTTP (o navegador já recebe o
    // Set-Cookie na resposta do fetch) quanto em processo, já que o Next
    // mantém o contexto da requisição atual em toda a cadeia de chamadas.
    login: async (_: unknown, args: { email: unknown; password: unknown; remember?: boolean | null }) => {
      const result = await authService.login({ email: args.email, password: args.password });
      if (!result.success) {
        return { success: false, errors: toFieldErrorList(result.errors), userId: null, passwordChangedAt: null };
      }

      await setSessionCookie(result.userId, result.passwordChangedAt, args.remember ?? false);

      return {
        success: true,
        errors: null,
        userId: result.userId,
        passwordChangedAt: result.passwordChangedAt.toISOString(),
      };
    },
    logout: async () => {
      await clearSessionCookie();
      return true;
    },
  },
};
