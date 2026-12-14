import { PrismaNeon } from "@prisma/adapter-neon";
import { PrismaClient } from "@/generated/prisma/client";

// Uso exclusivo desde src/modules/<modulo>/queries.ts y actions.ts.

function createPrismaClient() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("Falta la variable de entorno DATABASE_URL");
  }
  // DATABASE_URL es la URL pooled de Neon: la app abre muchas conexiones
  // cortas y el pooler las reparte.
  const adapter = new PrismaNeon({ connectionString });
  return new PrismaClient({ adapter });
}

// En desarrollo, Fast Refresh vuelve a ejecutar este módulo en cada cambio.
// Guardar el cliente en globalThis evita crear uno nuevo (y más conexiones)
// cada vez.
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const db = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = db;
}
