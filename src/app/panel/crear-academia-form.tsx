"use client";

import { useActionState, useState } from "react";
import { crearAcademia } from "@/modules/academies/actions";
import type { CrearAcademiaInput } from "@/modules/academies/schemas";
import { Campo } from "@/components/campo";

export function CrearAcademiaForm() {
  // useActionState conecta el form con la Server Action: `state` es lo último
  // que devolvió (los errores) y `enviando` indica si está en curso.
  const [state, formAction, enviando] = useActionState(crearAcademia, {});
  const [form, setForm] = useState<CrearAcademiaInput>({ name: "", address: "", city: "" });

  return (
    <form action={formAction} noValidate className="flex flex-col gap-4">
      <Campo label="Nombre" name="name" value={form.name} autoComplete="organization"
        onChange={(name) => setForm({ ...form, name })} error={state.errores?.name?.[0]} />
      <Campo label="Dirección" name="address" value={form.address} autoComplete="street-address"
        onChange={(address) => setForm({ ...form, address })} error={state.errores?.address?.[0]} />
      <Campo label="Ciudad" name="city" value={form.city} autoComplete="address-level2"
        onChange={(city) => setForm({ ...form, city })} error={state.errores?.city?.[0]} />

      {state.errorGeneral && (
        <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-600">
          {state.errorGeneral}
        </p>
      )}

      <button type="submit" disabled={enviando}
        className="rounded-md bg-zinc-900 px-4 py-2 font-medium text-white hover:bg-zinc-700 disabled:opacity-50">
        {enviando ? "Creando academia…" : "Crear academia"}
      </button>
    </form>
  );
}
