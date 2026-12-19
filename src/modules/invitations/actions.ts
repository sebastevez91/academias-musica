"use server";

import { randomUUID } from "node:crypto";
import { refresh } from "next/cache";
import { z } from "zod";
import { Prisma } from "@/generated/prisma/client";
import { requireAcademyAccess } from "@/lib/access";
import { db } from "@/lib/db";
import { enviarInvitacion } from "@/lib/email";
import {
  academySlugSchema,
  cancelarInvitacionSchema,
  invitarProfesorSchema,
  type InvitarProfesorInput,
} from "./schemas";
import { generarToken, hashearToken } from "./token";

export type InvitarProfesorState = {
  errores?: Partial<Record<keyof InvitarProfesorInput, string[]>>;
  errorGeneral?: string;
  invitado?: string;
};

export type CancelarInvitacionState = { error?: string };

const DIAS_DE_VALIDEZ = 7;

export async function invitarProfesor(
  academySlug: string,
  _prevState: InvitarProfesorState,
  formData: FormData,
): Promise<InvitarProfesorState> {
  // El slug solo dice QUÉ academia; el permiso y el academyId salen de acá.
  // Va fuera de los try: redirect() y notFound() funcionan lanzando un error.
  const { academy, memberships } = await requireAdmin(academySlug);

  const resultado = invitarProfesorSchema.safeParse(Object.fromEntries(formData));
  if (!resultado.success) {
    return { errores: z.flattenError(resultado.error).fieldErrors };
  }
  const { email } = resultado.data;

  const token = generarToken();
  let invitationId: string;
  try {
    const guardada = await guardarInvitacion({
      academyId: academy.id,
      invitedByMembershipId: memberships.find(({ role }) => role === "ADMIN")!.id,
      email,
      tokenHash: hashearToken(token),
    });
    if ("error" in guardada) return { errores: { email: [guardada.error] } };
    invitationId = guardada.id;
  } catch (error) {
    console.error("No se pudo guardar la invitación", error);
    return { errorGeneral: "No pudimos crear la invitación. Intentá de nuevo." };
  }

  try {
    await enviarInvitacion({ para: email, academia: academy.name, link: linkDeInvitacion(token) });
  } catch (error) {
    console.error("No se pudo enviar la invitación", error);
    // Si quedara guardada, figuraría como pendiente sin que nadie la haya
    // recibido, y bloquearía el reintento.
    await db.invitation.deleteMany({ where: { id: invitationId, academyId: academy.id } });
    return { errorGeneral: "No pudimos enviar el email. Intentá de nuevo." };
  }

  refresh(); // vuelve a renderizar la página, con la lista actualizada
  return { invitado: email };
}

export async function cancelarInvitacion(
  academySlug: string,
  _prevState: CancelarInvitacionState,
  formData: FormData,
): Promise<CancelarInvitacionState> {
  const { academy } = await requireAdmin(academySlug);

  const resultado = cancelarInvitacionSchema.safeParse(Object.fromEntries(formData));
  if (!resultado.success) return { error: "La invitación no es válida." };

  try {
    // El filtro por academyId impide que un ADMIN cancele invitaciones de otra
    // academia cambiando el id. deleteMany no falla si ya no existe.
    await db.invitation.deleteMany({
      where: { id: resultado.data.invitationId, academyId: academy.id, acceptedAt: null },
    });
  } catch (error) {
    console.error("No se pudo cancelar la invitación", error);
    return { error: "No pudimos cancelarla. Intentá de nuevo." };
  }

  refresh();
  return {};
}

// Las funciones de acá abajo no se exportan: en un archivo "use server" todo lo
// exportado es un endpoint público.

async function requireAdmin(academySlug: string) {
  return requireAcademyAccess(academySlugSchema.parse(academySlug), ["ADMIN"]);
}

function linkDeInvitacion(token: string): string {
  // La URL base sale de la configuración y no del header Host, que lo manda el
  // cliente y podría apuntar el link a otro sitio.
  return new URL(`/invitaciones/${token}`, process.env.BETTER_AUTH_URL).toString();
}

type NuevaInvitacion = {
  academyId: string;
  invitedByMembershipId: string;
  email: string;
  tokenHash: string;
};

async function guardarInvitacion(datos: NuevaInvitacion): Promise<{ id: string } | { error: string }> {
  const ahora = new Date();
  const expiresAt = new Date(ahora.getTime() + DIAS_DE_VALIDEZ * 24 * 60 * 60 * 1000);

  // Serializable: si llegan dos invitaciones iguales a la vez, Postgres rechaza
  // una. Sin esto, las dos verían "no hay pendiente" y se crearían ambas.
  return db.$transaction(
    async (tx) => {
      const profesor = await tx.membership.findFirst({
        where: { academyId: datos.academyId, role: "TEACHER", user: { email: datos.email } },
        select: { id: true },
      });
      if (profesor) return { error: "Ese email ya es profesor/a de la academia." };

      const pendiente = await tx.invitation.findFirst({
        where: {
          academyId: datos.academyId,
          email: datos.email,
          role: "TEACHER",
          acceptedAt: null,
          expiresAt: { gt: ahora },
        },
        select: { id: true },
      });
      if (pendiente) {
        return { error: "Ya hay una invitación pendiente para ese email. Para reenviarla, cancelala primero." };
      }

      return tx.invitation.create({
        data: { ...datos, id: randomUUID(), role: "TEACHER", expiresAt },
        select: { id: true },
      });
    },
    { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
  );
}
