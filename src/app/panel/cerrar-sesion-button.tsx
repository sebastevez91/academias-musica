"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export function CerrarSesionButton() {
  const router = useRouter();
  const [saliendo, setSaliendo] = useState(false);

  async function cerrarSesion() {
    setSaliendo(true);
    await authClient.signOut(); // borra la sesión en la base y la cookie
    router.push("/login");
    router.refresh(); // descarta el /panel que quedó en la caché del router
  }

  return (
    <button onClick={cerrarSesion} disabled={saliendo}
      className="rounded-md border border-zinc-300 px-4 py-2 text-sm font-medium hover:bg-zinc-100 disabled:opacity-50">
      {saliendo ? "Cerrando…" : "Cerrar sesión"}
    </button>
  );
}
