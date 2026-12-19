import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const TOKEN_URL = "https://store.example.test/admin/oauth/access_token";
const GRAPHQL_URL_PREFIX = "https://store.example.test/admin/api/";

const mockFetch = vi.fn();
vi.stubGlobal("fetch", mockFetch);

function tokenResponse(accessToken: string, expiresIn = 86399) {
  return {
    ok: true,
    status: 200,
    json: async () => ({ access_token: accessToken, expires_in: expiresIn }),
  };
}

function graphqlResponse(data: unknown) {
  return { ok: true, status: 200, json: async () => ({ data }) };
}

function unauthorizedResponse() {
  return {
    ok: false,
    status: 401,
    text: async () => "Invalid API key or access token",
  };
}

function setEnv(env: Record<string, string>) {
  for (const key of [
    "SHOPIFY_STORE_DOMAIN",
    "SHOPIFY_ADMIN_ACCESS_TOKEN",
    "SHOPIFY_CLIENT_ID",
    "SHOPIFY_CLIENT_SECRET",
  ]) {
    if (env[key] === undefined) delete process.env[key];
    else process.env[key] = env[key];
  }
}

const CLIENT_CREDENTIALS_ENV = {
  SHOPIFY_STORE_DOMAIN: "store.example.test",
  SHOPIFY_CLIENT_ID: "test-client-id",
  SHOPIFY_CLIENT_SECRET: "test-client-secret",
};

// secrets.ts reads process.env at import time, so each test loads fresh
// modules after setting its environment.
async function load(env: Record<string, string>) {
  setEnv(env);
  vi.resetModules();
  const adminToken = await import("@/src/shopify/admin-token");
  const client = await import("@/src/shopify/client");
  return { ...adminToken, ...client };
}

function tokenCalls() {
  return mockFetch.mock.calls.filter(([url]) => url === TOKEN_URL);
}

function graphqlCalls() {
  return mockFetch.mock.calls.filter(([url]) =>
    String(url).startsWith(GRAPHQL_URL_PREFIX),
  );
}

describe("Shopify Admin access token", () => {
  beforeEach(() => {
    mockFetch.mockReset();
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-19T12:00:00.000Z"));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("requests a token with client credentials", async () => {
    const { getShopifyAdminAccessToken } = await load(CLIENT_CREDENTIALS_ENV);
    mockFetch.mockResolvedValueOnce(tokenResponse("token-1"));

    await expect(getShopifyAdminAccessToken()).resolves.toBe("token-1");

    expect(mockFetch).toHaveBeenCalledTimes(1);
    const [url, init] = mockFetch.mock.calls[0]!;
    expect(url).toBe(TOKEN_URL);
    expect(init.method).toBe("POST");
    const body = new URLSearchParams(init.body);
    expect(body.get("grant_type")).toBe("client_credentials");
    expect(body.get("client_id")).toBe("test-client-id");
    expect(body.get("client_secret")).toBe("test-client-secret");
  });

  it("reuses the cached token and shares concurrent requests", async () => {
    const { getShopifyAdminAccessToken } = await load(CLIENT_CREDENTIALS_ENV);
    mockFetch.mockResolvedValueOnce(tokenResponse("token-1"));

    const [first, second] = await Promise.all([
      getShopifyAdminAccessToken(),
      getShopifyAdminAccessToken(),
    ]);
    vi.advanceTimersByTime(60 * 60 * 1000);
    const third = await getShopifyAdminAccessToken();

    expect([first, second, third]).toEqual(["token-1", "token-1", "token-1"]);
    expect(mockFetch).toHaveBeenCalledTimes(1);
  });

  it("renews the token 10 minutes before it expires", async () => {
    const { getShopifyAdminAccessToken } = await load(CLIENT_CREDENTIALS_ENV);
    mockFetch
      .mockResolvedValueOnce(tokenResponse("token-1", 86399))
      .mockResolvedValueOnce(tokenResponse("token-2", 86399));

    await getShopifyAdminAccessToken();

    // 11 minutes before expiry: still cached.
    vi.advanceTimersByTime((86399 - 11 * 60) * 1000);
    await expect(getShopifyAdminAccessToken()).resolves.toBe("token-1");
    expect(mockFetch).toHaveBeenCalledTimes(1);

    // 9 minutes before expiry: inside the renewal margin.
    vi.advanceTimersByTime(2 * 60 * 1000);
    await expect(getShopifyAdminAccessToken()).resolves.toBe("token-2");
    expect(mockFetch).toHaveBeenCalledTimes(2);
  });

  it("requests a new token after invalidation", async () => {
    const { getShopifyAdminAccessToken, invalidateShopifyAdminAccessToken } =
      await load(CLIENT_CREDENTIALS_ENV);
    mockFetch
      .mockResolvedValueOnce(tokenResponse("token-1"))
      .mockResolvedValueOnce(tokenResponse("token-2"));

    await getShopifyAdminAccessToken();
    // A token that is not the cached one leaves the cache alone.
    invalidateShopifyAdminAccessToken("some-older-token");
    await expect(getShopifyAdminAccessToken()).resolves.toBe("token-1");

    invalidateShopifyAdminAccessToken();
    await expect(getShopifyAdminAccessToken()).resolves.toBe("token-2");
    expect(mockFetch).toHaveBeenCalledTimes(2);
  });

  it("does not cache a failed token request", async () => {
    const { getShopifyAdminAccessToken } = await load(CLIENT_CREDENTIALS_ENV);
    mockFetch
      .mockResolvedValueOnce({ ok: false, status: 400, json: async () => ({}) })
      .mockResolvedValueOnce(tokenResponse("token-1"));

    await expect(getShopifyAdminAccessToken()).rejects.toThrow(
      "Shopify token request failed (400)",
    );
    await expect(getShopifyAdminAccessToken()).resolves.toBe("token-1");
  });

  it("sends the token in X-Shopify-Access-Token", async () => {
    const { shopifyGraphQL, isShopifyConfigured } = await load(
      CLIENT_CREDENTIALS_ENV,
    );
    mockFetch
      .mockResolvedValueOnce(tokenResponse("token-1"))
      .mockResolvedValueOnce(graphqlResponse({ shop: { name: "Vélora" } }));

    expect(isShopifyConfigured()).toBe(true);
    await expect(shopifyGraphQL("{ shop { name } }", {})).resolves.toEqual({
      shop: { name: "Vélora" },
    });
    expect(graphqlCalls()[0]![1].headers["X-Shopify-Access-Token"]).toBe(
      "token-1",
    );
  });

  it("invalidates the token and retries once on 401", async () => {
    const { shopifyGraphQL } = await load(CLIENT_CREDENTIALS_ENV);
    mockFetch
      .mockResolvedValueOnce(tokenResponse("token-1"))
      .mockResolvedValueOnce(unauthorizedResponse())
      .mockResolvedValueOnce(tokenResponse("token-2"))
      .mockResolvedValueOnce(graphqlResponse({ ok: true }));

    await expect(shopifyGraphQL("{ shop { name } }", {})).resolves.toEqual({
      ok: true,
    });

    expect(tokenCalls()).toHaveLength(2);
    expect(
      graphqlCalls().map(([, init]) => init.headers["X-Shopify-Access-Token"]),
    ).toEqual(["token-1", "token-2"]);
  });

  it("gives up after a second 401", async () => {
    const { shopifyGraphQL } = await load(CLIENT_CREDENTIALS_ENV);
    mockFetch
      .mockResolvedValueOnce(tokenResponse("token-1"))
      .mockResolvedValueOnce(unauthorizedResponse())
      .mockResolvedValueOnce(tokenResponse("token-2"))
      .mockResolvedValueOnce(unauthorizedResponse());

    await expect(shopifyGraphQL("{ shop { name } }", {})).rejects.toThrow(
      "Shopify API error (401)",
    );
    expect(mockFetch).toHaveBeenCalledTimes(4);
  });

  it("falls back to the static token without client credentials", async () => {
    const { getShopifyAdminAccessToken, shopifyGraphQL, isShopifyConfigured } =
      await load({
        SHOPIFY_STORE_DOMAIN: "store.example.test",
        SHOPIFY_ADMIN_ACCESS_TOKEN: "static-admin-token",
      });

    await expect(getShopifyAdminAccessToken()).resolves.toBe(
      "static-admin-token",
    );
    expect(mockFetch).not.toHaveBeenCalled();
    expect(isShopifyConfigured()).toBe(true);

    mockFetch.mockResolvedValueOnce(graphqlResponse({ ok: true }));
    await shopifyGraphQL("{ shop { name } }", {});
    expect(tokenCalls()).toHaveLength(0);
    expect(graphqlCalls()[0]![1].headers["X-Shopify-Access-Token"]).toBe(
      "static-admin-token",
    );

    // A static token cannot be renewed: a 401 is reported without a retry.
    mockFetch.mockReset();
    mockFetch.mockResolvedValueOnce(unauthorizedResponse());
    await expect(shopifyGraphQL("{ shop { name } }", {})).rejects.toThrow(
      "Shopify API error (401)",
    );
    expect(mockFetch).toHaveBeenCalledTimes(1);
  });
});
