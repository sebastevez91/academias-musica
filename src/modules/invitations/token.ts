import { createHash, randomBytes } from "node:crypto";

// 32 bytes (256 bits) al azar: imposible de adivinar. base64url usa solo
// caracteres válidos en una URL, así que el token va en el link sin escapar.
export function generarToken(): string {
  return randomBytes(32).toString("base64url");
}

// En la base se guarda solo el hash: si alguien lee la tabla, no puede armar
// los links. SHA-256 alcanza (sin bcrypt) porque el token ya es aleatorio: no
// hay un diccionario de tokens probables, como sí lo hay de contraseñas.
export function hashearToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}
