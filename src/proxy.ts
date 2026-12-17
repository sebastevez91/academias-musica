import { NextResponse, type NextRequest } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

// Primer filtro, rápido: solo mira si EXISTE la cookie de sesión (no consulta
// la base). Una cookie vencida o inventada pasa este chequeo; por eso /panel
// vuelve a validar la sesión real con getSession(). La seguridad está ahí;
// esto es una optimización para no renderizar de más.
export function proxy(request: NextRequest) {
  if (!getSessionCookie(request)) {
    return NextResponse.redirect(new URL("/login", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/panel/:path*"],
};
