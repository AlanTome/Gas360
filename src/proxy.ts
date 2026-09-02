import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { SESSION_COOKIE_NAME } from "@/api/lib/session-cookie-name";

// /api/graphql fica FORA da lista de públicos, de propósito: o fluxo real de
// login roda em processo (Server Action na própria página /login, que já é
// pública) e nunca precisa bater no endpoint HTTP de fora. Deixar
// /api/graphql público exporia todas as queries (clientes, vendas,
// financeiro...) sem autenticação a qualquer requisição externa.
const PUBLIC_PATHS = ["/login"];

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
