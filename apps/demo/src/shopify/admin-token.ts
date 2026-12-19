/**
 * Shopify Admin API access token.
 *
 * Dev Dashboard apps (Vélora) get Admin tokens through the client credentials
 * grant and they expire after 24 hours, so the token is requested on demand,
 * cached in memory and renewed shortly before it expires.
 *
 * Without SHOPIFY_CLIENT_ID / SHOPIFY_CLIENT_SECRET the static
 * SHOPIFY_ADMIN_ACCESS_TOKEN is returned unchanged (Clara).
 */

import {
  SHOPIFY_ADMIN_ACCESS_TOKEN,
  SHOPIFY_CLIENT_ID,
  SHOPIFY_CLIENT_SECRET,
  SHOPIFY_STORE_DOMAIN,
} from "@/app/api/secrets";

// Renew this long before the token expires.
const REFRESH_MARGIN_MS = 10 * 60 * 1000;
const DEFAULT_EXPIRES_IN_SECONDS = 86399;

type CachedToken = { accessToken: string; refreshAt: number };

let cachedToken: CachedToken | null = null;
let pendingRequest: Promise<string> | null = null;

export function usesShopifyClientCredentials(): boolean {
  return Boolean(SHOPIFY_CLIENT_ID && SHOPIFY_CLIENT_SECRET);
}

export function hasShopifyAdminCredentials(): boolean {
  return usesShopifyClientCredentials() || Boolean(SHOPIFY_ADMIN_ACCESS_TOKEN);
}

async function requestAccessToken(): Promise<string> {
  if (!SHOPIFY_STORE_DOMAIN) {
    throw new Error("Shopify API credentials not configured");
  }

  const response = await fetch(
    `https://${SHOPIFY_STORE_DOMAIN}/admin/oauth/access_token`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        Accept: "application/json",
      },
      body: new URLSearchParams({
        grant_type: "client_credentials",
        client_id: SHOPIFY_CLIENT_ID,
        client_secret: SHOPIFY_CLIENT_SECRET,
      }).toString(),
      cache: "no-store",
    },
  );

  if (!response.ok) {
    // Status only: the body may echo request details.
    throw new Error(`Shopify token request failed (${response.status})`);
  }

  const data = (await response.json()) as {
    access_token?: unknown;
    expires_in?: unknown;
  };
  if (typeof data.access_token !== "string" || !data.access_token) {
    throw new Error("Shopify token response is missing access_token");
  }

  const expiresIn =
    typeof data.expires_in === "number" && data.expires_in > 0
      ? data.expires_in
      : DEFAULT_EXPIRES_IN_SECONDS;
  cachedToken = {
    accessToken: data.access_token,
    refreshAt: Date.now() + expiresIn * 1000 - REFRESH_MARGIN_MS,
  };
  return data.access_token;
}

/**
 * Returns a valid Admin API token: the cached client-credentials token
 * (renewed 10 minutes before expiry) or the static token when the app has no
 * client credentials.
 */
export async function getShopifyAdminAccessToken(): Promise<string> {
  if (!usesShopifyClientCredentials()) return SHOPIFY_ADMIN_ACCESS_TOKEN;

  if (cachedToken && Date.now() < cachedToken.refreshAt) {
    return cachedToken.accessToken;
  }

  // Concurrent callers share one token request.
  if (!pendingRequest) {
    pendingRequest = requestAccessToken().finally(() => {
      pendingRequest = null;
    });
  }
  return pendingRequest;
}

/**
 * Drops the cached token so the next call requests a new one. Pass the token
 * that was rejected to avoid discarding one that was already renewed by a
 * concurrent request.
 */
export function invalidateShopifyAdminAccessToken(rejectedToken?: string) {
  if (rejectedToken && cachedToken?.accessToken !== rejectedToken) return;
  cachedToken = null;
}
