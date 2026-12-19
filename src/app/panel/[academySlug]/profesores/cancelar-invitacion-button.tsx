"use client";

import { useActionState } from "react";
import { cancelarInvitacion } from "@/modules/invitations/actions";

type Props = { academySlug: string; invitationId: string; email: string };

export function CancelarInvitacionButton({ academySlug, invitationId, email }: Props) {
  // bind deja fijo el primer argumento de la action. No es secreto ni confiable:
  // el servidor vuelve a verificar el permiso sobre esa academia.
  const [state, formAction, cancelando] = useActionState(cancelarInvitacion.bind(null, academySlug), {});

  return (
    <form action={formAction} className="flex shrink-0 flex-col items-end gap-1">
      <input type="hidden" name="invitationId" value={invitationId} />
      <button type="submit" disabled={cancelando} aria-label={`Cancelar la invitación de ${email}`}
        className="rounded-md border border-zinc-300 px-3 py-1 text-sm font-medium hover:bg-zinc-100 disabled:opacity-50">
        {cancelando ? "Cancelando…" : "Cancelar"}
      </button>
      {state.error && <p role="alert" className="text-sm text-red-600">{state.error}</p>}
    </form>
  );
}
