import { z } from "zod";

// Esquemas compartidos: hoy los usa el cliente para validar antes de enviar,
// y mañana los podemos reutilizar en el servidor sin duplicar reglas.

export const registroSchema = z.object({
  name: z.string().trim().min(1, "Ingresá tu nombre."),
  email: z.email("Ingresá un email válido."),
  password: z
    .string()
    .min(8, "La contraseña debe tener al menos 8 caracteres."),
});

export const loginSchema = z.object({
  email: z.email("Ingresá un email válido."),
  password: z.string().min(1, "Ingresá tu contraseña."),
});

export type RegistroInput = z.infer<typeof registroSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
