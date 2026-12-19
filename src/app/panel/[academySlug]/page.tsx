import { Suspense } from "react";
import Link from "next/link";
import { Role } from "@/generated/prisma/browser";
import { requireAcademyAccess } from "@/lib/access";
import { nombresDeRoles } from "@/modules/academies/roles";

// Con cacheComponents, params también es dinámico: lo pasamos como promesa y
// lo esperamos dentro de <Suspense>.
export default function AcademiaPage({ params }: PageProps<"/panel/[academySlug]">) {
  return (
    <main className="mx-auto mt-20 w-full max-w-sm rounded-xl border border-zinc-200 p-6 shadow-sm">
      <Suspense fallback={<p className="text-zinc-500">Cargando…</p>}>
        <Academia params={params} />
      </Suspense>
    </main>
  );
}

async function Academia({ params }: Pick<PageProps<"/panel/[academySlug]">, "params">) {
  const { academySlug } = await params;
  // Sin sesión redirige a /login; si la academia no existe o no tengo rol, 404.
  const { academy, roles } = await requireAcademyAccess(academySlug, Object.values(Role));

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold">{academy.name}</h1>
        <p className="text-zinc-500">Tu rol: {nombresDeRoles(roles)}</p>
      </div>
      {roles.includes("ADMIN") && (
        <Link href={`/panel/${academy.slug}/profesores`} className="text-sm underline">Profesores</Link>
      )}
      <Link href="/panel" className="text-sm underline">Volver a mis academias</Link>
    </div>
  );
}
