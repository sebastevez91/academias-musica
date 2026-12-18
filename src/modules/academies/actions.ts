"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { Prisma } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { getSession } from "@/modules/auth/queries";
import { crearAcademiaSchema, type CrearAcademiaInput } from "./schemas";
import { elegirSlugLibre, generarSlug } from "./slug";

export type CrearAcademiaState = {
  errores?: Partial<Record<keyof CrearAcademiaInput, string[]>>;
  errorGeneral?: string;
};

const MAX_INTENTOS = 3;

export async function crearAcademia(
  _prevState: CrearAcademiaState,
  formData: FormData,
): Promise<CrearAcademiaState> {
  // Una Server Action es un endpoint público: se puede llamar sin pasar por
  // la página, así que valida la sesión y los datos por su cuenta.
  const session = await getSession();
  if (!session) redirect("/login");

  const resultado = crearAcademiaSchema.safeParse(Object.fromEntries(formData));
  if (!resultado.success) {
    return { errores: z.flattenError(resultado.error).fieldErrors };
  }

  let slug: string;
  try {
    slug = await guardarAcademia(session.user.id, resultado.data);
  } catch (error) {
    console.error("No se pudo crear la academia", error);
    return { errorGeneral: "No pudimos crear la academia. Intentá de nuevo." };
  }

  // Sin esto, al volver a /panel se podría ver la lista anterior.
  revalidatePath("/panel");
  // redirect() funciona lanzando un error: va fuera del try para que el catch
  // no lo capture.
  redirect(`/panel/${slug}`);
}

// No se exporta: en un archivo "use server" todo lo exportado es un endpoint,
// y este recibe un userId sin verificar.
async function guardarAcademia(userId: string, datos: CrearAcademiaInput): Promise<string> {
  const base = generarSlug(datos.name);

  for (let intento = 1; ; intento++) {
    try {
      // Todo o nada: si falla la membresía, no queda una academia sin ADMIN.
      return await db.$transaction(async (tx) => {
        const parecidas = await tx.academy.findMany({
          where: { slug: { startsWith: base } },
          select: { slug: true },
        });
        const slug = elegirSlugLibre(base, parecidas.map((academy) => academy.slug));

        const academy = await tx.academy.create({
          data: { ...datos, slug, status: "PENDING" },
        });
        await tx.membership.create({
          data: { userId, academyId: academy.id, role: "ADMIN" },
        });
        return academy.slug;
      });
    } catch (error) {
      // Si dos personas eligen el mismo slug a la vez, el @unique de la base
      // rechaza a la segunda (P2002). Reintentamos: ahora verá el slug ocupado.
      const slugOcupado =
        error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002";
      if (!slugOcupado || intento >= MAX_INTENTOS) throw error;
    }
  }
}
