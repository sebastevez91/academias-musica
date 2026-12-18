import "server-only";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db"; // ajustá al nombre que exporta tu db.ts
import type { Role } from "@/generated/prisma/client";

// Importá el enum Role desde tu cliente generado (buscá en src/generated/prisma)

export async function requireAcademyAccess(slug: string, allowedRoles: Role[]) {

    const session = await auth.api.getSession({ headers: await headers() });
    if (!session) {
      redirect("/login");
    }

    const academy = await db.academy.findUnique({
        where: { slug },
    });
    if (!academy) {
        notFound();
    }

    const memberships = await db.membership.findMany({
        where: {
            userId: session.user.id,
            academyId: academy.id,
        },
        select: {
            role: true,
        },
    });
    const roles = memberships.map((m) => m.role);

    if (!roles.some((role) => allowedRoles.includes(role))) {
        notFound();
    }

    return { user: session.user, academy, roles };
}