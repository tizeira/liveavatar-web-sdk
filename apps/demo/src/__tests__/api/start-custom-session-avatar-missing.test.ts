import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const mocks = vi.hoisted(() => ({
  reserve: vi.fn(),
  fetch: vi.fn(),
}));
vi.mock("@/auth", () => ({ auth: vi.fn().mockResolvedValue(null) }));
vi.mock("@/app/api/secrets", () => ({
  API_KEY: "test-only",
  API_URL: "https://provider.invalid",
  // Sin avatar configurado: no debe existir ningún avatar por defecto.
  AVATAR_ID_MOBILE: "",
  AVATAR_ID_DESKTOP: "",
  HEYGEN_ELEVENLABS_SECRET_ID: "test-reference",
  ELEVENLABS_AGENT_ID: "test-agent",
  CHROMA_KEY_ENABLED: false,
  CHROMA_MIN_HUE: 0,
  CHROMA_MAX_HUE: 0,
  CHROMA_MIN_SATURATION: 0,
  CHROMA_EDGE_SHARPNESS: 0,
  CHROMA_BG_URL_DESKTOP: "",
  CHROMA_BG_URL_MOBILE: "",
  SHOPIFY_HMAC_SECRET: "test-only",
}));
vi.mock("@/src/lib/rate-limit", () => ({
  rateLimitByEndpoint: vi.fn().mockResolvedValue({ success: true }),
}));
vi.mock("@/src/lib/logger/secure-logger", () => ({
  logger: { info: vi.fn(), warn: vi.fn(), error: vi.fn(), debug: vi.fn() },
}));
vi.mock("@/src/consultations/repository", () => ({
  getRecentClaraConversationMemory: vi.fn().mockResolvedValue([]),
}));
vi.mock("@/src/consultations/security", () => ({
  hashConsultationAccessToken: vi.fn().mockReturnValue("test-hash"),
}));
vi.mock("@/src/lib/clara-buyer-access", () => ({
  CLARA_ACTIVE_SESSION_TTL_SECONDS: 720,
  CLARA_BUYER_COOKIE_NAME: "clara_buyer_access",
  readClaraBuyerTicket: vi.fn().mockResolvedValue({ buyerKey: "test-buyer" }),
  deriveAuthenticatedTesterKey: vi.fn().mockReturnValue("test-tester"),
  reserveClaraBuyerSession: mocks.reserve,
  cancelClaraBuyerSession: vi.fn(),
  attachClaraLiveAvatarSession: vi.fn(),
}));
const { POST } = await import("@/app/api/start-custom-session/route");

describe("avatar sin configurar", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubEnv("VERCEL_ENV", "preview");
    vi.stubGlobal("fetch", mocks.fetch);
  });

  it("falla con un código claro y no llama al proveedor ni reserva sesión", async () => {
    const response = await POST(
      new NextRequest("http://localhost/api/start-custom-session", {
        method: "POST",
        body: "{}",
      }),
    );

    expect(response.status).toBe(500);
    expect((await response.json()).code).toBe("HEYGEN_AVATAR_ID_MISSING");
    expect(mocks.fetch).not.toHaveBeenCalled();
    expect(mocks.reserve).not.toHaveBeenCalled();
  });
});
