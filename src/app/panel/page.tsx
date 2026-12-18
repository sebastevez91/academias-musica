import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getUserAcademies } from "@/modules/academies/queries";
import { nombresDeRoles } from "@/modules/academies/roles";
import { getSession } from "@/modules/auth/queries";
import { CerrarSesionButton } from "./cerrar-sesion-button";
import { CrearAcademiaForm } from "./crear-academia-form";

// Con cacheComponents, leer cookies/headers es un dato dinámico: va dentro de
// <Suspense>. El marco de la página se sirve al instante y el contenido llega
// por streaming cuando se resuelven la sesión y las academias.
export default function PanelPage() {
  return (
    <main className="mx-auto mt-20 w-full max-w-sm rounded-xl border border-zinc-200 p-6 shadow-sm">
      <Suspense fallback={<p className="text-zinc-500">Cargando…</p>}>
        <Panel />
      </Suspense>
    </main>
  );
}

async function Panel() {
  // Validación real de la sesión (el proxy solo miró que exista la cookie).
  const session = await getSession();
  if (!session) redirect("/login");

  const academies = await getUserAcademies(session.user.id);

  return (
    <div className="flex flex-col gap-8">
      <h1 className="text-2xl font-semibold">Hola, {session.user.name}</h1>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold">Mis academias</h2>
        {academies.length === 0 ? (
          <p className="text-sm text-zinc-500">Todavía no tenés academias. Creá la primera acá abajo.</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {academies.map((academy) => (
              <li key={academy.id}>
                <Link href={`/panel/${academy.slug}`}
                  className="flex flex-col rounded-md border border-zinc-300 px-4 py-2 hover:border-zinc-900">
                  <span className="font-medium">{academy.name}</span>
                  <span className="text-sm text-zinc-500">{nombresDeRoles(academy.roles)}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold">Crear una academia</h2>
        {/* Next conserva el estado de /panel al navegar. Al cambiar la key,
            React descarta el form anterior y, al volver, aparece vacío. */}
        <CrearAcademiaForm key={academies.length} />
      </section>

      <CerrarSesionButton />
    </div>
  );
}
