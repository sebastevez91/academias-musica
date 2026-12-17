"use client";

import { useState } from "react";
import { z } from "zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { registroSchema, type RegistroInput } from "@/modules/auth/schemas";
import { mensajeDeError } from "@/modules/auth/errors";
import { Campo } from "@/components/campo";

type Errores = Partial<Record<keyof RegistroInput, string>>;

export function RegistroForm() {
  const router = useRouter();
  const [form, setForm] = useState<RegistroInput>({ name: "", email: "", password: "" });
  const [errores, setErrores] = useState<Errores>({});
  const [errorServidor, setErrorServidor] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorServidor(null);

    // 1) Validamos en el cliente: si falla, ni siquiera llamamos al servidor.
    const resultado = registroSchema.safeParse(form);
    if (!resultado.success) {
      const campos = z.flattenError(resultado.error).fieldErrors;
      setErrores({
        name: campos.name?.[0],
        email: campos.email?.[0],
        password: campos.password?.[0],
      });
      return;
    }
    setErrores({});

    // 2) Better Auth crea el usuario y, si sale bien, ya deja la sesión iniciada.
    setEnviando(true);
    const { error } = await authClient.signUp.email(resultado.data);
    setEnviando(false);

    if (error) {
      setErrorServidor(mensajeDeError(error));
      return;
    }
    router.push("/panel");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
      <Campo label="Nombre" name="name" value={form.name} autoComplete="name"
        onChange={(name) => setForm({ ...form, name })} error={errores.name} />
      <Campo label="Email" name="email" type="email" value={form.email} autoComplete="email"
        onChange={(email) => setForm({ ...form, email })} error={errores.email} />
      <Campo label="Contraseña" name="password" type="password" value={form.password} autoComplete="new-password"
        onChange={(password) => setForm({ ...form, password })} error={errores.password} />

      {errorServidor && (
        <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-600">
          {errorServidor}
        </p>
      )}

      <button type="submit" disabled={enviando}
        className="rounded-md bg-zinc-900 px-4 py-2 font-medium text-white hover:bg-zinc-700 disabled:opacity-50">
        {enviando ? "Creando cuenta…" : "Crear cuenta"}
      </button>

      <p className="text-center text-sm text-zinc-600">
        ¿Ya tenés cuenta? <Link href="/login" className="underline">Iniciá sesión</Link>
      </p>
    </form>
  );
}
