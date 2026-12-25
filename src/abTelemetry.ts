export type AbVariant = "control" | "ai" | "work";

export interface AbState {
  variant: AbVariant;
  path: string;
}

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    __AB_STATE__?: AbState;
  }
}

const GA_ID = "G-B6KTLNTBQH";

const viewFired = new Set<string>();
const dwellFired = new Set<string>();
let dwellCleanup: (() => void) | null = null;

function sendEvent(name: string, params: Record<string, string | number | boolean>) {
  if (typeof window === "undefined") return;
  if (typeof window.gtag === "function") {
    window.gtag("event", name, {
      send_to: GA_ID,
      ...params,
    });
  }
}

export function isPreviewMode(): boolean {
  if (typeof window === "undefined") return false;
  return new URLSearchParams(window.location.search).get("preview") === "1";
}

export function resolveAbVariant(pathname: string, search: string): AbVariant {
  const cleanPath = pathname.replace(/\/$/, "") || "/";
  const vParam = (new URLSearchParams(search).get("v") || "").toLowerCase();
  if (cleanPath === "/ai" || vParam === "ai") return "ai";
  if (cleanPath === "/work" || vParam === "work") return "work";
  return "control";
}

export function initAbTelemetry(variant: AbVariant): void {
  if (typeof window === "undefined") return;
  const path = window.location.pathname.replace(/\/$/, "") || "/";
  const preview = isPreviewMode();

  window.__AB_STATE__ = { variant, path };

  const viewKey = `${variant}:${path}`;
  if (!viewFired.has(viewKey)) {
    viewFired.add(viewKey);
    sendEvent("ab_variant_view", { variant, path, preview });
  }

  if (dwellCleanup) {
    dwellCleanup();
    dwellCleanup = null;
  }

  if (dwellFired.has(variant)) return;

  let activeMs = 0;
  let lastTick = document.visibilityState === "visible" ? Date.now() : 0;

  const stop = () => {
    window.clearInterval(intervalId);
    document.removeEventListener("visibilitychange", onVisibility);
    dwellCleanup = null;
  };

  const onVisibility = () => {
    if (document.visibilityState === "visible") {
      lastTick = Date.now();
    } else if (lastTick > 0) {
      activeMs += Date.now() - lastTick;
      lastTick = 0;
    }
  };

  const intervalId = window.setInterval(() => {
    if (dwellFired.has(variant)) {
      stop();
      return;
    }
    if (document.visibilityState === "visible") {
      const now = Date.now();
      if (lastTick > 0) activeMs += now - lastTick;
      lastTick = now;
    }
    if (activeMs >= 30_000) {
      dwellFired.add(variant);
      sendEvent("ab_dwell_30s", { variant });
      stop();
    }
  }, 1000);

  document.addEventListener("visibilitychange", onVisibility);
  dwellCleanup = stop;
}

export function trackCtaClick(variant: AbVariant, cta: string): void {
  sendEvent("ab_cta_click", { variant, cta });
}

export function trackSpecimenOpen(variant: AbVariant, specimenId: string): void {
  sendEvent("ab_specimen_open", { variant, specimen_id: specimenId });
}

export function trackResumeDownload(variant: AbVariant, pdf: string): void {
  sendEvent("ab_resume_download", { variant, pdf });
}
