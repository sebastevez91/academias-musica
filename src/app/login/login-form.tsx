"use client";

import { useState } from "react";
import { z } from "zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { loginSchema, type LoginInput } from "@/modules/auth/schemas";
import { mensajeDeError } from "@/modules/auth/errors";
import { Campo } from "@/components/campo";

type Errores = Partial<Record<keyof LoginInput, string>>;

export function LoginForm() {
  const router = useRouter();
  const [form, setForm] = useState<LoginInput>({ email: "", password: "" });
  const [errores, setErrores] = useState<Errores>({});
  const [errorServidor, setErrorServidor] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorServidor(null);

    const resultado = loginSchema.safeParse(form);
    if (!resultado.success) {
      const campos = z.flattenError(resultado.error).fieldErrors;
      setErrores({ email: campos.email?.[0], password: campos.password?.[0] });
      return;
    }
    setErrores({});

    setEnviando(true);
    const { error } = await authClient.signIn.email(resultado.data);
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
      <Campo label="Email" name="email" type="email" value={form.email} autoComplete="email"
        onChange={(email) => setForm({ ...form, email })} error={errores.email} />
      <Campo label="Contraseña" name="password" type="password" value={form.password} autoComplete="current-password"
        onChange={(password) => setForm({ ...form, password })} error={errores.password} />

      {errorServidor && (
        <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-600">
          {errorServidor}
        </p>
      )}

      <button type="submit" disabled={enviando}
        className="rounded-md bg-zinc-900 px-4 py-2 font-medium text-white hover:bg-zinc-700 disabled:opacity-50">
        {enviando ? "Ingresando…" : "Iniciar sesión"}
      </button>

      <p className="text-center text-sm text-zinc-600">
        ¿No tenés cuenta? <Link href="/registro" className="underline">Registrate</Link>
      </p>
    </form>
  );
}
