// Configuración de la CLI de Prisma (migrate, generate, studio).
// La CLI de Prisma 7 no carga .env sola: lo hace dotenv.
import "dotenv/config";
import { defineConfig, env } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    // Conexión directa (sin pooler): las migraciones necesitan una sesión
    // propia, y el pooler de Neon comparte conexiones entre transacciones.
    url: env("DATABASE_URL_UNPOOLED"),
  },
});
