"use client";

import { useActionState, useState } from "react";
import { invitarProfesor, type InvitarProfesorState } from "@/modules/invitations/actions";
import { Campo } from "@/components/campo";

export function InvitarProfesorForm({ academySlug }: { academySlug: string }) {
  const [email, setEmail] = useState("");
  const [state, formAction, enviando] = useActionState(
    async (prevState: InvitarProfesorState, formData: FormData) => {
      const resultado = await invitarProfesor(academySlug, prevState, formData);
      // Si hubo un error, el email queda escrito para poder corregirlo.
      if (resultado.invitado) setEmail("");
      return resultado;
    },
    {},
  );

  return (
    <form action={formAction} noValidate className="flex flex-col gap-4">
      <Campo label="Email" name="email" type="email" value={email} autoComplete="off"
        onChange={setEmail} error={state.errores?.email?.[0]} />

      {state.errorGeneral && (
        <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-600">
          {state.errorGeneral}
        </p>
      )}
      {state.invitado && (
        <p role="status" className="rounded-md bg-green-50 px-3 py-2 text-sm text-green-700">
          Invitación enviada a {state.invitado}.
        </p>
      )}

      <button type="submit" disabled={enviando}
        className="rounded-md bg-zinc-900 px-4 py-2 font-medium text-white hover:bg-zinc-700 disabled:opacity-50">
        {enviando ? "Enviando…" : "Invitar"}
      </button>
    </form>
  );
}
