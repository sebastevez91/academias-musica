import "server-only";
import { db } from "@/lib/db";

// Academias donde el usuario tiene algún rol. Partimos de Academy (y no de
// Membership) para que una academia salga una sola vez aunque tenga dos roles.
export async function getUserAcademies(userId: string) {
  const academies = await db.academy.findMany({
    where: { memberships: { some: { userId } } },
    select: {
      id: true,
      name: true,
      slug: true,
      // Solo MIS membresías, no las de todos los miembros.
      memberships: { where: { userId }, select: { role: true } },
    },
    orderBy: { name: "asc" },
  });

  return academies.map(({ memberships, ...academy }) => ({
    ...academy,
    roles: memberships.map((membership) => membership.role),
  }));
}
