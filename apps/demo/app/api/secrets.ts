// HeyGen API Configuration
export const API_KEY = process.env.HEYGEN_API_KEY || "";
export const API_URL = "https://api.liveavatar.com";

// Chroma Key toggle — "true" = green screen avatar + frontend chroma key
// Configure per-environment in Vercel: set only for Preview, not Production.
export const CHROMA_KEY_ENABLED =
  (process.env.CHROMA_KEY_ENABLED || "false").toLowerCase() === "true";

// Chroma Key tuning (all optional — override via env vars)
// Defaults tuned aggressively for HeyGen green screen — eliminates dots in hair/clothing
export const CHROMA_MIN_HUE = Number(process.env.CHROMA_MIN_HUE) || 90;
export const CHROMA_MAX_HUE = Number(process.env.CHROMA_MAX_HUE) || 160;
export const CHROMA_MIN_SATURATION =
  Number(process.env.CHROMA_MIN_SATURATION) || 0.08;
export const CHROMA_EDGE_SHARPNESS =
  Number(process.env.CHROMA_EDGE_SHARPNESS) || 10;

// Custom background URLs for chroma key. No default image: without these the
// avatar is shown over the page background.
export const CHROMA_BG_URL_DESKTOP = process.env.CHROMA_BG_URL_DESKTOP || "";
export const CHROMA_BG_URL_MOBILE = process.env.CHROMA_BG_URL_MOBILE || "";

// Avatar IDs - Responsive configuration
// No hay avatar por defecto: si falta la variable, la sesión falla con
// HEYGEN_AVATAR_ID_MISSING en vez de mostrar el avatar de otra marca.
// When CHROMA_KEY_ENABLED=true → use green-screen (no background) avatar IDs
// When CHROMA_KEY_ENABLED=false → use avatars with pre-designed background

// Mobile: Portrait aspect ratio (9:16)
export const AVATAR_ID_MOBILE = CHROMA_KEY_ENABLED
  ? process.env.HEYGEN_AVATAR_ID_MOBILE_GREENSCREEN ||
    process.env.HEYGEN_AVATAR_ID_MOBILE ||
    ""
  : process.env.HEYGEN_AVATAR_ID_MOBILE || "";

// Desktop: Landscape aspect ratio (16:9)
export const AVATAR_ID_DESKTOP = CHROMA_KEY_ENABLED
  ? process.env.HEYGEN_AVATAR_ID_DESKTOP_GREENSCREEN ||
    process.env.HEYGEN_AVATAR_ID_DESKTOP ||
    ""
  : process.env.HEYGEN_AVATAR_ID_DESKTOP || "";

// Default fallback
export const AVATAR_ID = AVATAR_ID_DESKTOP;

// FULL MODE Customizations
export const VOICE_ID = process.env.HEYGEN_VOICE_ID || "";
export const CONTEXT_ID = process.env.HEYGEN_CONTEXT_ID || "";
export const LANGUAGE = process.env.HEYGEN_LANGUAGE || "es";

// CUSTOM MODE Customizations
export const ELEVENLABS_API_KEY = process.env.ELEVENLABS_API_KEY || "";
export const OPENAI_API_KEY = process.env.OPENAI_API_KEY || "";

// ELEVENLABS VOICE AGENT
export const ELEVENLABS_AGENT_ID = process.env.ELEVENLABS_AGENT_ID || "";

// ELEVENLABS WEBHOOKS / AGENT TOOLS (server-side only)
export const ELEVENLABS_WEBHOOK_SECRET =
  process.env.ELEVENLABS_WEBHOOK_SECRET || "";
export const CLARA_AGENT_TOOL_SECRET =
  process.env.CLARA_AGENT_TOOL_SECRET || "";
export const CRON_SECRET = process.env.CRON_SECRET || "";

// ELEVENLABS PLUGIN — HeyGen-stored secret (not the raw API key)
export const HEYGEN_ELEVENLABS_SECRET_ID =
  process.env.HEYGEN_ELEVENLABS_SECRET_ID || "";

// SHOPIFY Configuration
export const SHOPIFY_STORE_DOMAIN = process.env.SHOPIFY_STORE_DOMAIN || "";
export const SHOPIFY_ADMIN_ACCESS_TOKEN =
  process.env.SHOPIFY_ADMIN_ACCESS_TOKEN || "";
// Dev Dashboard apps (Vélora): Admin tokens come from client credentials and
// expire after 24h. When both are set they replace SHOPIFY_ADMIN_ACCESS_TOKEN.
export const SHOPIFY_CLIENT_ID = process.env.SHOPIFY_CLIENT_ID || "";
export const SHOPIFY_CLIENT_SECRET = process.env.SHOPIFY_CLIENT_SECRET || "";
export const SHOPIFY_HMAC_SECRET = process.env.SHOPIFY_HMAC_SECRET || "";
