import { describe, expect, it } from "vitest";
import { elegirSlugLibre, generarSlug } from "./slug";

describe("generarSlug", () => {
  it.each([
    ["pasa a minúsculas y une con guiones", "Escuela Do Re Mi", "escuela-do-re-mi"],
    ["quita acentos", "Música y Canción", "musica-y-cancion"],
    ["quita acentos ya descompuestos en Unicode", "Mu\u0301sica", "musica"],
    ["quita la diéresis", "Academia Güemes", "academia-guemes"],
    ["convierte la ñ en n", "El Ñandú Pequeño", "el-nandu-pequeno"],
    ["colapsa espacios repetidos", "Do   Re \t Mi", "do-re-mi"],
    ["ignora espacios en las puntas", "  Do Re Mi  ", "do-re-mi"],
    ["reemplaza caracteres especiales", "Rock & Pop: ¡Clases!", "rock-pop-clases"],
    ["colapsa guiones repetidos", "Do -- Re_Mi", "do-re-mi"],
    ["conserva los números", "Estudio 54", "estudio-54"],
    ["devuelve vacío si no hay letras ni números", "¡¿&?!", ""],
  ])("%s", (_caso, nombre, esperado) => {
    expect(generarSlug(nombre)).toBe(esperado);
  });
});

describe("elegirSlugLibre", () => {
  it("usa el slug base si está libre", () => {
    expect(elegirSlugLibre("do-re-mi", [])).toBe("do-re-mi");
  });

  it("agrega -2 si el base está ocupado", () => {
    expect(elegirSlugLibre("do-re-mi", ["do-re-mi"])).toBe("do-re-mi-2");
  });

  it("sigue contando hasta encontrar uno libre", () => {
    expect(elegirSlugLibre("do-re-mi", ["do-re-mi", "do-re-mi-2", "do-re-mi-3"])).toBe("do-re-mi-4");
  });

  it("no se confunde con slugs que solo empiezan igual", () => {
    expect(elegirSlugLibre("do-re", ["do-re-mi"])).toBe("do-re");
  });
});
