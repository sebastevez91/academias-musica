import "server-only";
import { Resend } from "resend";

// Remitente de prueba de Resend: solo entrega al email de la propia cuenta.
// Para escribirle a cualquiera hay que verificar un dominio en Resend.
const REMITENTE = "Academias de música <onboarding@resend.dev>";

type Invitacion = { para: string; academia: string; link: string };

export async function enviarInvitacion({ para, academia, link }: Invitacion) {
  const enDesarrollo = process.env.NODE_ENV === "development";
  // Solo en desarrollo: el link contiene el token y no debe quedar en los logs
  // de producción.
  if (enDesarrollo) console.log(`[email] Invitación para ${para}: ${link}`);

  try {
    await enviar({
      para,
      asunto: `Te invitaron a ser profesor/a en ${academia}`,
      // Texto plano: el nombre de la academia lo escribe un usuario, y así no
      // hay HTML que escapar.
      texto: [
        `Te invitaron a sumarte como profesor/a a ${academia}.`,
        `Para aceptar, entrá a este link:\n${link}`,
        "El link vence en 7 días. Si no esperabas esta invitación, ignorá este email.",
      ].join("\n\n"),
    });
  } catch (error) {
    if (!enDesarrollo) throw error;
    // En desarrollo se puede seguir con el link de la consola.
    console.warn("[email] No se pudo enviar; usá el link de arriba.", error);
  }
}

async function enviar({ para, asunto, texto }: { para: string; asunto: string; texto: string }) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) throw new Error("Falta la variable de entorno RESEND_API_KEY");

  // Se crea acá y no al importar el módulo, para que el build no exija la key.
  const resend = new Resend(apiKey);
  // El SDK no lanza errores: los devuelve, y hay que revisarlos.
  const { error } = await resend.emails.send({
    from: REMITENTE,
    to: para,
    subject: asunto,
    text: texto,
  });
  if (error) throw new Error(`Resend: ${error.message}`);
}
