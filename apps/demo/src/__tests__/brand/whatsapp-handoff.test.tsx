import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

async function render(variant: "pill" | "button") {
  vi.resetModules();
  const { WhatsAppHandoff } = await import("@/src/components/WhatsAppHandoff");
  return renderToStaticMarkup(<WhatsAppHandoff variant={variant} />);
}

afterEach(() => vi.unstubAllEnvs());

describe("derivación por WhatsApp", () => {
  it("no muestra nada mientras el número no esté configurado", async () => {
    vi.stubEnv("NEXT_PUBLIC_WHATSAPP_NUMBER", "");
    expect(await render("pill")).toBe("");
    expect(await render("button")).toBe("");
  });

  it("descarta un número inválido en vez de armar un enlace roto", async () => {
    vi.stubEnv("NEXT_PUBLIC_WHATSAPP_NUMBER", "12345");
    expect(await render("button")).toBe("");
  });

  it("arma el enlace wa.me con solo dígitos y abre en otra pestaña", async () => {
    vi.stubEnv("NEXT_PUBLIC_WHATSAPP_NUMBER", "+54 9 11 5555-0000");
    vi.stubEnv("NEXT_PUBLIC_WHATSAPP_HOURS", "lunes a viernes de 9 a 18 h");
    const pill = await render("pill");
    const button = await render("button");

    expect(pill).toContain('href="https://wa.me/5491155550000?text=');
    expect(pill).toContain('target="_blank"');
    expect(pill).toContain('aria-label="Hablar con una persona por WhatsApp"');
    expect(button).toContain("Hablar con una persona por WhatsApp");
    expect(button).toContain("Atención: lunes a viernes de 9 a 18 h");
    expect(button).toContain("Victoria");
  });
});
