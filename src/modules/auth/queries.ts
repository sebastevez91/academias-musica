import { headers } from "next/headers";
import { auth } from "@/lib/auth";

// Devuelve la sesión actual (o null) validándola contra la base de datos.
// Lee las cookies del request a través de headers(), así que es un dato
// dinámico: quien la use tiene que estar dentro de un <Suspense>.
export async function getSession() {
  return auth.api.getSession({ headers: await headers() });
}
