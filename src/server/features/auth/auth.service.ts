import { hashPassword, verifyPassword } from "@/server/lib/password";

import * as authRepository from "./auth.repository";
import { loginFormSchema } from "./auth.schema";

const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_DURATION_MS = 15 * 60 * 1000;

// Usado quando o e-mail não existe, pra rodar o mesmo cálculo de hash (lento
// de propósito) que rodaria pra um e-mail real — sem isso, a resposta pra um
// e-mail inexistente volta mais rápido que pra uma senha errada, dando pra
// descobrir por tempo de resposta quais e-mails têm conta.
const DUMMY_PASSWORD_HASH = hashPassword("senha-falsa-so-para-igualar-o-tempo-de-resposta");

export type LoginServiceResult =
  | { success: true; userId: number; passwordChangedAt: Date }
  | { success: false; errors: Record<string, string[]> };

export async function login(input: unknown): Promise<LoginServiceResult> {
  const result = loginFormSchema.safeParse(input);
  if (!result.success) {
    return { success: false, errors: result.error.flatten().fieldErrors as Record<string, string[]> };
  }

  const user = await authRepository.getUserByEmail(result.data.email);

  if (user?.lockedUntil && user.lockedUntil.getTime() > Date.now()) {
    const minutesLeft = Math.ceil((user.lockedUntil.getTime() - Date.now()) / 60000);
    return {
      success: false,
      errors: {
        password: [
          `Muitas tentativas incorretas. Tente novamente em ${minutesLeft} minuto${minutesLeft === 1 ? "" : "s"}.`,
        ],
      },
    };
  }

  const passwordMatches = verifyPassword(result.data.password, user?.passwordHash ?? DUMMY_PASSWORD_HASH);

  if (!user || !passwordMatches) {
    if (user) {
      const attempts = user.failedLoginAttempts + 1;
      const shouldLock = attempts >= MAX_FAILED_ATTEMPTS;
      await authRepository.registerFailedLoginAttempt(
        user.id,
        shouldLock ? 0 : attempts,
        shouldLock ? new Date(Date.now() + LOCKOUT_DURATION_MS) : null,
      );
    }
    return { success: false, errors: { password: ["E-mail ou senha incorretos."] } };
  }

  if (user.failedLoginAttempts > 0 || user.lockedUntil) {
    await authRepository.resetFailedLoginAttempts(user.id);
  }

  return { success: true, userId: user.id, passwordChangedAt: user.passwordChangedAt };
}
