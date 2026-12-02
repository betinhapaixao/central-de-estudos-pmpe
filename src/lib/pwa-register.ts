import { registerSW } from "virtual:pwa-register";

import { shouldCacheAppNavigation, shouldRegisterPwa } from "./pwa-policy";

function currentPwaEnvironment() {
  return {
    isProduction: import.meta.env.PROD,
    hostname: window.location.hostname,
    isIframe: window.self !== window.top,
    search: window.location.search,
  };
}

async function unregisterAppServiceWorker(): Promise<void> {
  if (!("serviceWorker" in navigator)) return;

  try {
    const registrations = await navigator.serviceWorker.getRegistrations();
    const appRegistrations = registrations.filter((registration) => {
      const worker =
        registration.active ?? registration.waiting ?? registration.installing;
      return worker ? new URL(worker.scriptURL).pathname === "/sw.js" : false;
    });

    await Promise.allSettled(
      appRegistrations.map((registration) => registration.unregister()),
    );
  } catch {
    // A blocked Service Worker API must not prevent the application from loading.
  }
}

async function cacheCurrentNavigation(
  registration: ServiceWorkerRegistration,
): Promise<void> {
  const pathname = window.location.pathname;
  const currentUrl = new URL(pathname, window.location.origin);
  if (!shouldCacheAppNavigation(currentUrl, window.location.origin)) return;

  try {
    const cacheName = `workbox-runtime-${registration.scope}`;
    const cache = await caches.open(cacheName);
    if (!(await cache.match(pathname))) await cache.add(pathname);
  } catch {
    // Offline caching is an enhancement; a failed warm-up is safe to ignore.
  }
}

export async function registerPwa(): Promise<void> {
  if (!("serviceWorker" in navigator)) return;

  if (!shouldRegisterPwa(currentPwaEnvironment())) {
    await unregisterAppServiceWorker();
    return;
  }

  registerSW({
    immediate: true,
    onRegisteredSW(_scriptUrl, registration) {
      if (registration) void cacheCurrentNavigation(registration);
    },
    onRegisterError(error) {
      console.error("Não foi possível ativar o modo offline:", error);
    },
  });
}
