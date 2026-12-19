import "server-only";
import { db } from "@/lib/db";

// Pendiente = no aceptada y no vencida. El academyId tiene que venir de
// requireAcademyAccess.
export async function getInvitacionesPendientes(academyId: string) {
  return db.invitation.findMany({
    where: { academyId, acceptedAt: null, expiresAt: { gt: new Date() } },
    // Sin tokenHash: la pantalla no lo necesita.
    select: { id: true, email: true, expiresAt: true },
    orderBy: { createdAt: "desc" },
  });
}
