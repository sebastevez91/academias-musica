import { RegistroForm } from "./registro-form";

export default function RegistroPage() {
  return (
    <main className="mx-auto mt-20 w-full max-w-sm rounded-xl border border-zinc-200 p-6 shadow-sm">
      <h1 className="mb-6 text-2xl font-semibold">Crear cuenta</h1>
      <RegistroForm />
    </main>
  );
}
