import { z } from "zod";
import { generarSlug } from "./slug";

export const crearAcademiaSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Ingresá el nombre de la academia.")
    .max(100, "El nombre puede tener hasta 100 caracteres.")
    // Un nombre como "¡!" daría un slug vacío y una URL rota.
    .refine((name) => generarSlug(name) !== "", "El nombre debe tener al menos una letra (a-z) o un número."),
  address: z
    .string()
    .trim()
    .min(1, "Ingresá la dirección.")
    .max(200, "La dirección puede tener hasta 200 caracteres."),
  city: z
    .string()
    .trim()
    .min(1, "Ingresá la ciudad.")
    .max(100, "La ciudad puede tener hasta 100 caracteres."),
});

export type CrearAcademiaInput = z.infer<typeof crearAcademiaSchema>;
