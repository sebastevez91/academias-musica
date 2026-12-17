// Traduce los códigos de error de Better Auth a mensajes en español.
const MENSAJES: Record<string, string> = {
  USER_ALREADY_EXISTS: "Ya existe una cuenta con ese email.",
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: "Ya existe una cuenta con ese email.",
  INVALID_EMAIL_OR_PASSWORD: "Email o contraseña incorrectos.",
  PASSWORD_TOO_SHORT: "La contraseña debe tener al menos 8 caracteres.",
};

export function mensajeDeError(error: { code?: string; message?: string }) {
  if (error.code && MENSAJES[error.code]) return MENSAJES[error.code];
  return error.message || "Ocurrió un error. Intentá de nuevo.";
}
