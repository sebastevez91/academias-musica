import type { Role } from "@/generated/prisma/browser";

// Record<Role, string> obliga a traducir todos los roles: si se agrega uno al
// schema y falta acá, falla el typecheck.
const NOMBRES: Record<Role, string> = {
  ADMIN: "Administrador/a",
  TEACHER: "Profesor/a",
  STUDENT: "Alumno/a",
};

// Una persona puede tener varios roles en la misma academia.
export function nombresDeRoles(roles: Role[]): string {
  return roles.map((role) => NOMBRES[role]).join(", ");
}
