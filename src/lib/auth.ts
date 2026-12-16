import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { db } from "@/lib/db";

// Configuración de Better Auth (solo servidor).
// BETTER_AUTH_SECRET (firma las cookies) y BETTER_AUTH_URL (URL base de la
// app) se leen solos desde process.env: no hace falta pasarlos acá.
export const auth = betterAuth({
  // Reutiliza el mismo PrismaClient de la app: no abre conexiones extra.
  database: prismaAdapter(db, { provider: "postgresql" }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
  },
});
