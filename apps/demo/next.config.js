// Dominio propio de la tienda (si lo hay), para permitir que embeba la app.
// Los dominios *.myshopify.com ya están permitidos más abajo.
function storeOrigin() {
  try {
    return new URL(process.env.NEXT_PUBLIC_STORE_URL || "").origin;
  } catch {
    return "";
  }
}
const STORE_ORIGIN = storeOrigin();

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Transpile internal workspace packages
  transpilePackages: ["@heygen/liveavatar-web-sdk"],
  // Turbopack config for module resolution
  turbopack: {
    resolveAlias: {
      // Polyfill for Node.js events module
      events: "events",
      // Direct alias to SDK build output (fixes Vercel workspace resolution)
      "@heygen/liveavatar-web-sdk": "../../packages/js-sdk/lib/index.esm.js",
    },
  },
  async headers() {
    return [
      {
        // Apply to all routes
        source: "/:path*",
        headers: [
          // Content Security Policy - Allow HeyGen, ElevenLabs, OpenAI, LiveKit
          {
            key: "Content-Security-Policy",
            value: [
              "default-src 'self'",
              "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
              "style-src 'self' 'unsafe-inline'",
              "img-src 'self' data: blob: https://*.heygen.com https://*.liveavatar.com https://*.livekit.cloud https://cdn.shopify.com https://*.shopifycdn.com",
              "media-src 'self' blob: https://*.heygen.com https://*.liveavatar.com wss://*.livekit.cloud",
              "connect-src 'self' https://*.heygen.com https://*.liveavatar.com https://api.elevenlabs.io wss://*.elevenlabs.io https://api.openai.com https://*.livekit.cloud wss://*.livekit.cloud wss://*.heygen.io https://*.heygen.io",
              // Allow embedding from Shopify (myshopify.com, shopify.com) and the store's own domain
              `frame-ancestors 'self' https://*.myshopify.com https://*.shopify.com https://admin.shopify.com ${STORE_ORIGIN} http://localhost:*`.replace(
                /\s+/g,
                " ",
              ),
              "worker-src 'self' blob:",
            ].join("; "),
          },
          // Permissions Policy for microphone access in iframes
          {
            key: "Permissions-Policy",
            value: `microphone=(self "https://*.myshopify.com" "https://*.shopify.com"${STORE_ORIGIN ? ` "${STORE_ORIGIN}"` : ""})`,
          },
          // X-Frame-Options removed - CSP frame-ancestors takes precedence
          // Some browsers need this for compatibility
        ],
      },
    ];
  },
};

export default nextConfig;
