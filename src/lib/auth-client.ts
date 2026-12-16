import { createAuthClient } from "better-auth/react";

// Cliente de Better Auth para componentes "use client".
// Sin baseURL: la API vive en el mismo dominio (/api/auth), así que usa el
// origen actual y no necesitamos una variable NEXT_PUBLIC_*.
export const authClient = createAuthClient();
