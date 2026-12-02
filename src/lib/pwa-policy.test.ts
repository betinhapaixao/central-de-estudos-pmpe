import { describe, expect, it } from "vitest";

import { shouldCacheAppNavigation, shouldRegisterPwa } from "./pwa-policy";

const production = {
  isProduction: true,
  hostname: "centro-de-estudo.lovable.app",
  isIframe: false,
  search: "",
};

describe("PWA registration policy", () => {
  it("allows the published application to register offline support", () => {
    expect(shouldRegisterPwa(production)).toBe(true);
  });

  it("never registers in development, previews, or embedded previews", () => {
    expect(shouldRegisterPwa({ ...production, isProduction: false })).toBe(false);
    expect(
      shouldRegisterPwa({
        ...production,
        hostname: "id-preview--94812f2c-43be-4ad3-b246-cf03896ebe4f.lovable.app",
      }),
    ).toBe(false);
    expect(shouldRegisterPwa({ ...production, isIframe: true })).toBe(false);
  });

  it("honors the offline kill switch and keeps custom domains eligible", () => {
    expect(shouldRegisterPwa({ ...production, search: "?sw=off" })).toBe(false);
    expect(
      shouldRegisterPwa({ ...production, hostname: "estudos.exemplo.com.br" }),
    ).toBe(true);
  });
});

describe("Offline cache privacy policy", () => {
  it("never caches API, OAuth, or cross-origin responses", () => {
    const origin = "https://centro-de-estudo.lovable.app";
    expect(shouldCacheAppNavigation(new URL(`${origin}/api/private`), origin)).toBe(false);
    expect(shouldCacheAppNavigation(new URL(`${origin}/~oauth/callback`), origin)).toBe(false);
    expect(
      shouldCacheAppNavigation(new URL("https://example.supabase.co/rest/v1/records"), origin),
    ).toBe(false);
  });

  it("allows only public application navigations in the navigation cache", () => {
    const origin = "https://centro-de-estudo.lovable.app";
    expect(shouldCacheAppNavigation(new URL(`${origin}/acesso`), origin)).toBe(true);
  });
});
