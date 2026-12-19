import "server-only";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db"; 
import type { Role } from "@/generated/prisma/client";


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
            id: true,
            role: true,
        },
    });
    const roles = memberships.map((m) => m.role);

    if (!roles.some((role) => allowedRoles.includes(role))) {
        notFound();
    }

    return { user: session.user, academy, roles, memberships };
}