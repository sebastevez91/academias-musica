import { z } from "zod";

export const invitarProfesorSchema = z.object({
  // En minúsculas, como los guarda Better Auth: así "Ana@x.com" y "ana@x.com"
  // cuentan como el mismo email al buscar duplicados.
  email: z.string().trim().toLowerCase().pipe(z.email("Ingresá un email válido.")),
});

export const cancelarInvitacionSchema = z.object({
  invitationId: z.uuid(),
});

// El slug llega como argumento de la action, y eso también lo manda el cliente.
export const academySlugSchema = z.string().min(1);

export type InvitarProfesorInput = z.infer<typeof invitarProfesorSchema>;
