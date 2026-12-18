// Funciones puras: mismo input, mismo output, sin base de datos ni red.
// Por eso se pueden testear sin preparar nada.

// "Escuela Do Re Mi" → "escuela-do-re-mi".
// Devuelve "" si el nombre no tiene ninguna letra (a-z) ni número.
export function generarSlug(nombre: string): string {
  return nombre
    .normalize("NFD") // separa la letra de su tilde: "é" → "e" + "´", "ñ" → "n" + "~"
    .replace(/\p{Diacritic}/gu, "") // borra las tildes sueltas
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-") // cada tramo de otros caracteres → un solo guion
    .replace(/^-|-$/g, ""); // sin guiones en las puntas
}

// Devuelve `base` si está libre; si no, le agrega el primer número libre
// desde 2: escuela, escuela-2, escuela-3...
export function elegirSlugLibre(base: string, ocupados: string[]): string {
  const usados = new Set(ocupados);
  if (!usados.has(base)) return base;

  let numero = 2;
  while (usados.has(`${base}-${numero}`)) numero++;
  return `${base}-${numero}`;
}
