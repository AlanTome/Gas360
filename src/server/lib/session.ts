import { createHmac, timingSafeEqual } from "node:crypto";
import { eq } from "drizzle-orm";
import { cookies } from "next/headers";

import { db } from "@/server/db/client";
import { users } from "@/server/db/schema";
import { SESSION_COOKIE_NAME } from "@/server/lib/session-cookie-name";

export { SESSION_COOKIE_NAME };

const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 30; // 30 dias

function getSecret(): string {
  const secret = process.env.SESSION_SECRET;
  if (!secret) {
    throw new Error("SESSION_SECRET não definida");
  }
  return secret;
}

function sign(payload: string): string {
  return createHmac("sha256", getSecret()).update(payload).digest("base64url");
}

export function createSessionToken(userId: number, passwordChangedAt: Date): string {
  const expiresAt = Date.now() + SESSION_MAX_AGE_SECONDS * 1000;
  const payload = `${userId}.${expiresAt}.${passwordChangedAt.getTime()}`;
  return `${payload}.${sign(payload)}`;
}

type VerifiedSessionToken = {
  userId: number;
  passwordChangedAtMs: number;
};

export function verifySessionToken(token: string): VerifiedSessionToken | null {
  const parts = token.split(".");
  if (parts.length !== 4) return null;

  const [userIdRaw, expiresAtRaw, passwordChangedAtRaw, signature] = parts;
  const payload = `${userIdRaw}.${expiresAtRaw}.${passwordChangedAtRaw}`;
  const expectedSignature = sign(payload);

  const signatureBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expectedSignature);
  if (signatureBuffer.length !== expectedBuffer.length) return null;
  if (!timingSafeEqual(signatureBuffer, expectedBuffer)) return null;

  const expiresAt = Number(expiresAtRaw);
  if (Number.isNaN(expiresAt) || expiresAt < Date.now()) return null;

  const passwordChangedAtMs = Number(passwordChangedAtRaw);
  if (Number.isNaN(passwordChangedAtMs)) return null;

  const userId = Number(userIdRaw);
  if (!Number.isInteger(userId) || userId <= 0) return null;

  return { userId, passwordChangedAtMs };
}

export async function setSessionCookie(
  userId: number,
  passwordChangedAt: Date,
  remember: boolean,
): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, createSessionToken(userId, passwordChangedAt), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    ...(remember ? { maxAge: SESSION_MAX_AGE_SECONDS } : {}),
  });
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

/**
 * Além de validar a assinatura e a expiração, confere se a senha do usuário
 * não mudou desde que o token foi emitido — assim, trocar a senha de alguém
 * (ou a própria) invalida sessões antigas na hora, em vez de esperar os 30
 * dias de expiração normal.
 */
export async function getSessionUserId(): Promise<number | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;

  const verified = verifySessionToken(token);
  if (!verified) return null;

  const [user] = await db
    .select({ passwordChangedAt: users.passwordChangedAt })
    .from(users)
    .where(eq(users.id, verified.userId));

  if (!user || user.passwordChangedAt.getTime() !== verified.passwordChangedAtMs) {
    return null;
  }

  return verified.userId;
}
