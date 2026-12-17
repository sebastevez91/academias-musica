import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSession } from "@/modules/auth/queries";
import { CerrarSesionButton } from "./cerrar-sesion-button";

// Con cacheComponents, leer cookies/headers es un dato dinámico: va dentro de
// <Suspense>. El marco de la página se sirve al instante y el saludo llega
// por streaming cuando se resuelve la sesión.
export default function PanelPage() {
  return (
    <main className="mx-auto mt-20 w-full max-w-sm rounded-xl border border-zinc-200 p-6 shadow-sm">
      <Suspense fallback={<p className="text-zinc-500">Cargando…</p>}>
        <Saludo />
      </Suspense>
    </main>
  );
}

async function Saludo() {
  // Validación real de la sesión (el proxy solo miró que exista la cookie).
  const session = await getSession();
  if (!session) redirect("/login");

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">Hola, {session.user.name}</h1>
      <CerrarSesionButton />
    </div>
  );
}
