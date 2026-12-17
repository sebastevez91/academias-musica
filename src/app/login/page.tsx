import { LoginForm } from "./login-form";

export default function LoginPage() {
  return (
    <main className="mx-auto mt-20 w-full max-w-sm rounded-xl border border-zinc-200 p-6 shadow-sm">
      <h1 className="mb-6 text-2xl font-semibold">Iniciar sesión</h1>
      <LoginForm />
    </main>
  );
}
