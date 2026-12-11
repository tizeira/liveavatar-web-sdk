import React from "react";
import { MessageCircle } from "lucide-react";
import { WHATSAPP_HOURS, whatsappHref } from "../brand";
import styles from "./ClaraVoiceAgent.module.css";

/**
 * Derivación a una persona por WhatsApp.
 *
 * - "pill": acceso compacto durante la llamada; se abre en otra pestaña para
 *   no cortar la conversación.
 * - "button": acción completa en el resumen, con el horario de atención.
 *
 * Sin NEXT_PUBLIC_WHATSAPP_NUMBER no se muestra nada: es preferible no ofrecer
 * el canal a mostrar un enlace que no lleva a ninguna parte.
 */
export function WhatsAppHandoff({
  variant = "button",
}: {
  variant?: "pill" | "button";
}) {
  const href = whatsappHref();
  if (!href) return null;

  if (variant === "pill") {
    return (
      <a
        className={`${styles.timerPill} ${styles.handoffPill}`}
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Hablar con una persona por WhatsApp"
      >
        <MessageCircle size={14} aria-hidden="true" />
        WhatsApp
      </a>
    );
  }

  return (
    <div className={styles.handoff}>
      <a
        className={styles.secondaryButton}
        href={href}
        target="_blank"
        rel="noopener noreferrer"
      >
        <MessageCircle size={17} aria-hidden="true" />
        Hablar con una persona por WhatsApp
      </a>
      {WHATSAPP_HOURS && (
        <p className={styles.handoffNote}>Atención: {WHATSAPP_HOURS}</p>
      )}
    </div>
  );
}
