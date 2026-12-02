const PREVIEW_LABEL = /^(?:id-preview|preview)(?:-[a-z0-9]+)?--.+$/;
const PROJECT_ID = "94812f2c-43be-4ad3-b246-cf03896ebe4f";

export type PwaEnvironment = {
  isProduction: boolean;
  hostname: string;
  isIframe: boolean;
  search: string;
};

function isPreviewHostname(hostname: string): boolean {
  const firstLabel = hostname.split(".")[0] ?? "";
  const isLovablePreviewDomain =
    hostname.endsWith(".lovable.app") ||
    hostname.endsWith(".gpt-eng.com") ||
    hostname.endsWith(".gptengineer.run");

  if (isLovablePreviewDomain && PREVIEW_LABEL.test(firstLabel)) return true;

  if (
    hostname === `project--${PROJECT_ID}-dev.lovable.app` ||
    hostname === `project--${PROJECT_ID}-dev.gpt-eng.com` ||
    hostname === `project--${PROJECT_ID}-dev.gptengineer.run`
  ) {
    return true;
  }

  return (
    hostname === "lovableproject.com" ||
    hostname.endsWith(".lovableproject.com") ||
    hostname === "lovableproject-dev.com" ||
    hostname.endsWith(".lovableproject-dev.com") ||
    hostname === "beta.lovable.dev" ||
    hostname.endsWith(".beta.lovable.dev")
  );
}

export function shouldRegisterPwa(environment: PwaEnvironment): boolean {
  if (!environment.isProduction || environment.isIframe) return false;

  const hostname = environment.hostname.toLowerCase();
  if (new URLSearchParams(environment.search).get("sw") === "off") return false;

  return !isPreviewHostname(hostname);
}

export function shouldCacheAppNavigation(url: URL, appOrigin?: string): boolean {
  if (appOrigin && url.origin !== appOrigin) return false;
  if (url.pathname.startsWith("/~oauth")) return false;
  if (url.pathname === "/api" || url.pathname.startsWith("/api/")) return false;

  return true;
}
