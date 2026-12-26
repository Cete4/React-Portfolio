// Visitor tracking for the three resume-test pages (/, /ai, /work).
// Every event, its parameters and the names in use are listed in README.md, "Visitor tracking".
// Keep that list in step with this file.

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

// The two storage keys and the code pattern are repeated in the inline script of index.html,
// which has to run before Google Analytics is configured. Change them in both places
// (scripts/telemetry-check.mjs fails when they differ).
const OWNER_KEY = "ab_owner";
const REF_KEY = "ab_ref";
const REF_PATTERN = /^[A-Za-z0-9-]{1,16}$/;

/** A section counts as seen once it has stayed at least half visible for this long. */
const SECTION_VIEW_MS = 1000;
/** Scroll depth is first measured after this long, or at the first scroll, so the layout has settled. */
const DEPTH_SETTLE_MS = 1000;
const DEPTH_MARKS = [25, 50, 75, 100] as const;

/**
 * Element ids reported as `section` by ab_section_view, per page.
 * Each id must exist in that page's markup (scripts/telemetry-check.mjs checks it).
 */
export const AB_SECTIONS: Record<AbVariant, readonly string[]> = {
  control: ["hero", "numbers", "work", "education", "projects", "skills", "contact", "footer"],
  ai: ["hero", "systems", "index", "stack", "experience", "education", "footer"],
  work: ["hero", "gallery", "catalog", "career", "education", "capabilities", "footer"],
};

const viewFired = new Set<string>();
const dwellFired = new Set<string>();
const sectionFired = new Set<string>();
const depthFired = new Set<string>();
let dwellCleanup: (() => void) | null = null;
let pageTrackingCleanup: (() => void) | null = null;
let ownerCache: boolean | null = null;
let refCache: string | null = null;

/**
 * True in a browser that opened any page with ?owner=1. It sends nothing until a page is opened
 * with ?owner=0. The flag lives in localStorage, so it holds for that browser profile only.
 */
export function isOwnerBrowser(): boolean {
  if (typeof window === "undefined") return false;
  if (ownerCache !== null) return ownerCache;
  const param = new URLSearchParams(window.location.search).get("owner");
  let owner = param === "1";
  try {
    if (param === "1") window.localStorage.setItem(OWNER_KEY, "1");
    else if (param === "0") window.localStorage.removeItem(OWNER_KEY);
    owner = window.localStorage.getItem(OWNER_KEY) === "1";
  } catch {
    // Storage is blocked: the address alone decides, for this page load only.
  }
  ownerCache = owner;
  return owner;
}

/**
 * The per-application code from ?r=<code>: letters, digits and dash, 16 characters at most.
 * It is kept in sessionStorage, so it lasts for the tab's session and is added to every event as
 * `ref`. Anything else in ?r= is ignored. The code is opaque: what it stands for is not on this site.
 */
export function getRef(): string {
  if (typeof window === "undefined") return "";
  if (refCache !== null) return refCache;
  const param = new URLSearchParams(window.location.search).get("r") ?? "";
  let ref = REF_PATTERN.test(param) ? param : "";
  try {
    if (ref) window.sessionStorage.setItem(REF_KEY, ref);
    else ref = window.sessionStorage.getItem(REF_KEY) ?? "";
  } catch {
    // Storage is blocked: the code holds for this page load only.
  }
  refCache = REF_PATTERN.test(ref) ? ref : "";
  return refCache;
}

function sendEvent(name: string, params: Record<string, string | number | boolean>) {
  if (typeof window === "undefined") return;
  if (isOwnerBrowser()) return;
  if (typeof window.gtag === "function") {
    const ref = getRef();
    window.gtag("event", name, {
      send_to: GA_ID,
      // A resume link opens a new tab and other links leave the page: the beacon transport hands
      // the event to the browser, which still sends it after the page is hidden or gone.
      transport_type: "beacon",
      ...params,
      ...(ref ? { ref } : {}),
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

/** `cta` names the button that was used (resume_header, resume_hero, ...), when it is known. */
export function trackResumeDownload(variant: AbVariant, pdf: string, cta?: string): void {
  sendEvent("ab_resume_download", { variant, pdf, ...(cta ? { cta } : {}) });
}

/** Turns a label into a name for `cta`: "Mobile & Web" becomes "mobile_web". */
export function ctaSlug(label: string): string {
  return label
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

/** Half of the element is on screen, or, when it is taller than the screen, it fills half the screen. */
function isHalfVisible(el: Element): boolean {
  const rect = el.getBoundingClientRect();
  const viewHeight = window.innerHeight || document.documentElement.clientHeight;
  const viewWidth = window.innerWidth || document.documentElement.clientWidth;
  if (rect.height <= 0 || rect.width <= 0 || viewHeight <= 0) return false;
  const shownHeight = Math.min(rect.bottom, viewHeight) - Math.max(rect.top, 0);
  const shownWidth = Math.min(rect.right, viewWidth) - Math.max(rect.left, 0);
  if (shownHeight <= 0 || shownWidth <= 0) return false;
  return shownHeight >= Math.min(rect.height, viewHeight) / 2;
}

interface WatchedSection {
  id: string;
  el: Element;
  /** Set by the IntersectionObserver: some part of the section is on screen. */
  onScreen: boolean;
  timer: number;
}

/**
 * Starts the tracking that needs the rendered page. Call it once the page is in the document,
 * and call the returned function to stop. It reports, for the given page:
 *
 * - ab_cta_click for a click (or a middle click on a link) on any element that carries a
 *   `data-cta="<name>"` attribute, and ab_resume_download as well when that link is a PDF;
 * - ab_section_view once per page load for each section in AB_SECTIONS that has been at least
 *   half visible for one second;
 * - ab_scroll_depth once per page load at 25, 50, 75 and 100 percent.
 */
export function startPageTracking(variant: AbVariant): () => void {
  if (typeof window === "undefined" || typeof document === "undefined") return () => {};
  if (pageTrackingCleanup) pageTrackingCleanup();
  if (isOwnerBrowser()) return () => {};

  // Clicks: one listener for the whole page, so every tracked link and button is counted the same way.
  const onClick = (event: MouseEvent) => {
    // A middle click opens a link in a new tab and arrives as "auxclick", never as "click".
    const middle = event.type === "auxclick";
    if (middle && event.button !== 1) return;
    const origin = event.target as Element | null;
    const el = origin && typeof origin.closest === "function" ? origin.closest("[data-cta]") : null;
    const cta = el?.getAttribute("data-cta");
    if (!el || !cta) return;
    const href = el.getAttribute("href") ?? "";
    if (middle && !href) return;
    if (/\.pdf(?:$|[?#])/i.test(href)) trackResumeDownload(variant, href, cta);
    trackCtaClick(variant, cta);
  };
  document.addEventListener("click", onClick, true);
  document.addEventListener("auxclick", onClick, true);

  // Sections: the observer says which sections are on screen at all, measure() decides the rest.
  const canObserve = typeof IntersectionObserver === "function";
  const watched: WatchedSection[] = [];
  for (const id of AB_SECTIONS[variant]) {
    const el = document.getElementById(id);
    if (el && !sectionFired.has(`${variant}:${id}`)) {
      watched.push({ id, el, onScreen: !canObserve, timer: 0 });
    }
  }

  let depthReady = false;

  const measureDepth = () => {
    const root = document.documentElement;
    const pageHeight = Math.max(root.scrollHeight, document.body ? document.body.scrollHeight : 0);
    const viewHeight = window.innerHeight || root.clientHeight;
    if (pageHeight <= 0 || viewHeight <= 0) return;
    const bottomEdge = window.scrollY + viewHeight;
    for (const mark of DEPTH_MARKS) {
      const key = `${variant}:${mark}`;
      if (depthFired.has(key)) continue;
      // The last mark allows a few pixels of rounding at the very bottom of the page.
      const reached = mark === 100 ? bottomEdge >= pageHeight - 4 : (bottomEdge / pageHeight) * 100 >= mark;
      if (!reached) continue;
      depthFired.add(key);
      sendEvent("ab_scroll_depth", { variant, depth: mark });
    }
  };

  const measure = () => {
    const pageVisible = document.visibilityState === "visible";
    for (const section of watched) {
      const key = `${variant}:${section.id}`;
      if (sectionFired.has(key)) continue;
      const showing = pageVisible && section.onScreen && isHalfVisible(section.el);
      if (showing && section.timer === 0) {
        section.timer = window.setTimeout(() => {
          section.timer = 0;
          if (sectionFired.has(key)) return;
          if (document.visibilityState !== "visible" || !isHalfVisible(section.el)) return;
          sectionFired.add(key);
          observer?.unobserve(section.el);
          sendEvent("ab_section_view", { variant, section: section.id });
        }, SECTION_VIEW_MS);
      } else if (!showing && section.timer !== 0) {
        window.clearTimeout(section.timer);
        section.timer = 0;
      }
    }
    if (depthReady && pageVisible) measureDepth();
  };

  const observer = canObserve
    ? new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            const section = watched.find((item) => item.el === entry.target);
            if (section) section.onScreen = entry.isIntersecting;
          }
          measure();
        },
        { threshold: [0, 0.25, 0.5, 0.75, 1] },
      )
    : null;
  for (const section of watched) observer?.observe(section.el);
  // Without an observer nothing reports the first screen, so look once now.
  if (!observer) measure();

  let frame = 0;
  const onScroll = () => {
    depthReady = true;
    if (frame) return;
    frame = window.requestAnimationFrame(() => {
      frame = 0;
      measure();
    });
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
  document.addEventListener("visibilitychange", measure);

  const settleTimer = window.setTimeout(() => {
    depthReady = true;
    measure();
  }, DEPTH_SETTLE_MS);

  const stop = () => {
    document.removeEventListener("click", onClick, true);
    document.removeEventListener("auxclick", onClick, true);
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("resize", onScroll);
    document.removeEventListener("visibilitychange", measure);
    observer?.disconnect();
    for (const section of watched) {
      if (section.timer !== 0) window.clearTimeout(section.timer);
      section.timer = 0;
    }
    window.clearTimeout(settleTimer);
    if (frame) window.cancelAnimationFrame(frame);
    if (pageTrackingCleanup === stop) pageTrackingCleanup = null;
  };
  pageTrackingCleanup = stop;
  return stop;
}
