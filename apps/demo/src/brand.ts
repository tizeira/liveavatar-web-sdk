/**
 * Identidad de marca de esta instancia (Vélora / Victoria).
 *
 * Todo texto, dominio o nombre visible para quien compra sale de acá, para que
 * no queden restos de otra marca repartidos por los componentes. Las variables
 * NEXT_PUBLIC_* se resuelven en build, así que este módulo sirve tanto en
 * servidor como en navegador.
 */

function cleanUrl(value: string | undefined): string {
  return (value || "").trim().replace(/\/+$/, "");
}

/** Solo dígitos, con código de país, como lo espera wa.me. */
function cleanPhone(value: string | undefined): string {
  const digits = (value || "").replace(/\D/g, "");
  return digits.length >= 8 && digits.length <= 15 ? digits : "";
}

export const ASSISTANT_NAME = "Victoria";
export const STORE_NAME = "Vélora";

/** Marca tipográfica: primera parte en peso fuerte, segunda en peso liviano. */
export const BRAND_MARK = { primary: "VÉLORA", secondary: "SKINCARE" };

export const STORE_URL =
  cleanUrl(process.env.NEXT_PUBLIC_STORE_URL) ||
  "https://17eqcp-x1.myshopify.com";
export const STORE_ACCOUNT_URL = `${STORE_URL}/account`;

/**
 * Derivación a una persona. Sin número configurado el botón no se muestra y
 * Victoria no debe prometer el canal: ver ops/elevenlabs/victoria/README.md.
 */
export const WHATSAPP_NUMBER = cleanPhone(
  process.env.NEXT_PUBLIC_WHATSAPP_NUMBER,
);
export const WHATSAPP_HOURS = (
  process.env.NEXT_PUBLIC_WHATSAPP_HOURS || ""
).trim();
export const WHATSAPP_DEFAULT_MESSAGE = `Hola, vengo de hablar con ${ASSISTANT_NAME} y quiero consultar con una persona del equipo de ${STORE_NAME}.`;

export function whatsappHref(
  message = WHATSAPP_DEFAULT_MESSAGE,
): string | null {
  if (!WHATSAPP_NUMBER) return null;
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

/** Usuarios de prueba de auth.ts: saltan la verificación de compra. */
export const TEST_USER_EMAILS = ["tester@velora.test", "demo@velora.test"];

/** Herramienta del agente de ElevenLabs que la app cita en el contexto. */
export const AGENT_TOOL_SAVE_ROUTINE = "guardar_rutina_velora";
