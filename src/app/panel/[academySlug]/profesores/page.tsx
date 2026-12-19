import { Suspense } from "react";
import Link from "next/link";
import { requireAcademyAccess } from "@/lib/access";
import { getInvitacionesPendientes } from "@/modules/invitations/queries";
import { CancelarInvitacionButton } from "./cancelar-invitacion-button";
import { InvitarProfesorForm } from "./invitar-profesor-form";

// Zona fija: el servidor suele correr en UTC y mostraría otro día.
const formatoFecha = new Intl.DateTimeFormat("es-AR", {
  dateStyle: "long",
  timeZone: "America/Argentina/Buenos_Aires",
});

export default function ProfesoresPage({ params }: PageProps<"/panel/[academySlug]/profesores">) {
  return (
    <main className="mx-auto mt-20 w-full max-w-sm rounded-xl border border-zinc-200 p-6 shadow-sm">
      <Suspense fallback={<p className="text-zinc-500">Cargando…</p>}>
        <Profesores params={params} />
      </Suspense>
    </main>
  );
}

async function Profesores({ params }: Pick<PageProps<"/panel/[academySlug]/profesores">, "params">) {
  const { academySlug } = await params;
  const { academy } = await requireAcademyAccess(academySlug, ["ADMIN"]);
  const invitaciones = await getInvitacionesPendientes(academy.id);

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-2xl font-semibold">Profesores</h1>
        <p className="text-zinc-500">{academy.name}</p>
      </div>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold">Invitar</h2>
        <InvitarProfesorForm academySlug={academy.slug} />
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold">Invitaciones pendientes</h2>
        {invitaciones.length === 0 ? (
          <p className="text-sm text-zinc-500">No hay invitaciones pendientes.</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {invitaciones.map((invitacion) => (
              <li key={invitacion.id}
                className="flex items-center justify-between gap-3 rounded-md border border-zinc-300 px-4 py-2">
                <div className="min-w-0">
                  <p className="font-medium break-words">{invitacion.email}</p>
                  <p className="text-sm text-zinc-500">Vence el {formatoFecha.format(invitacion.expiresAt)}</p>
                </div>
                <CancelarInvitacionButton academySlug={academy.slug}
                  invitationId={invitacion.id} email={invitacion.email} />
              </li>
            ))}
          </ul>
        )}
      </section>

      <Link href={`/panel/${academy.slug}`} className="text-sm underline">Volver a la academia</Link>
    </div>
  );
}
