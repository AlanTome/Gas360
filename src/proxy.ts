import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { SESSION_COOKIE_NAME } from "@/api/lib/session-cookie-name";

// /api/graphql precisa ficar público aqui: agora todo fetch de dado e toda
// mutation (incluindo login) rodam do navegador direto pro endpoint HTTP —
// não tem mais nenhuma chamada em processo. A mutation "login" não pode
// exigir sessão (é ela quem cria a sessão). A autorização de cada operação
// fica por conta do resolver (requireUserId/requireContextPermission em
// src/api/graphql/context.ts) — não deste bloqueio por cookie.
const PUBLIC_PATHS = ["/login", "/api/graphql"];

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (PUBLIC_PATHS.some((path) => pathname.startsWith(path))) {
    return NextResponse.next();
  }

  const hasSession = request.cookies.has(SESSION_COOKIE_NAME);
  if (!hasSession) {
    const loginUrl = new URL("/login", request.url);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|.*\\.(?:png|ico|svg|jpg|jpeg|gif|webp)$).*)",
  ],
};
