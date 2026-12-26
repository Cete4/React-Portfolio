// Checks the visitor tracking (src/abTelemetry.ts and the inline script of index.html) without a browser.
//
//   node scripts/telemetry-check.mjs      (after npm ci; it only reads, it changes nothing)
//
// It runs the tracking code against a small stand-in for window and document, with its own clock,
// and checks that the pages, index.html and README.md still agree with src/abTelemetry.ts.
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
import { transformWithEsbuild } from "vite";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), "utf8");

const GA_ID = "G-B6KTLNTBQH";
const failures = [];
let checks = 0;

function check(name, ok, detail = "") {
  checks += 1;
  if (!ok) failures.push(detail ? `${name}: ${detail}` : name);
}

// Compares by value, whatever the order of the keys.
function canon(value) {
  if (Array.isArray(value)) return value.map(canon);
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.keys(value)
        .sort()
        .map((key) => [key, canon(value[key])]),
    );
  }
  return value;
}
function same(name, actual, expected) {
  const a = JSON.stringify(canon(actual));
  const e = JSON.stringify(canon(expected));
  check(name, a === e, `expected ${e}, got ${a}`);
}

// ---------- the module under test, compiled once and loaded fresh for every page load ----------

const telemetryPath = path.join(ROOT, "src", "abTelemetry.ts");
const telemetrySource = read("src/abTelemetry.ts");
const compiled = await transformWithEsbuild(telemetrySource, telemetryPath, { sourcemap: false });
let loads = 0;
async function loadTelemetry() {
  loads += 1;
  const text = `${compiled.code}\n// page load ${loads}\n`;
  return import(`data:text/javascript;base64,${Buffer.from(text).toString("base64")}`);
}

// ---------- a stand-in for the browser ----------

function makeStorage(initial = {}) {
  const map = new Map(Object.entries(initial));
  const guard = (storage) => {
    if (storage.blocked) throw new Error("storage is blocked");
  };
  return {
    blocked: false,
    getItem(key) {
      guard(this);
      return map.has(key) ? map.get(key) : null;
    },
    setItem(key, value) {
      guard(this);
      map.set(key, String(value));
    },
    removeItem(key) {
      guard(this);
      map.delete(key);
    },
  };
}

const realDateNow = Date.now;

/** One page load: sets window, document and IntersectionObserver, and returns the controls. */
function makeBrowser({
  url = "/",
  local = makeStorage(),
  session = makeStorage(),
  viewHeight = 1000,
  pageHeight = 8000,
  observer = true,
} = {}) {
  const parsed = new URL(url, "https://example.test");
  const events = [];
  let now = 1_000_000;
  let nextId = 1;
  const timers = new Map();
  const winListeners = new Map();
  const docListeners = new Map();
  const on = (map) => (type, fn) => {
    if (!map.has(type)) map.set(type, new Set());
    map.get(type).add(fn);
  };
  const off = (map) => (type, fn) => {
    map.get(type)?.delete(fn);
  };
  const emit = (map, type, event = { type }) => {
    for (const fn of [...(map.get(type) ?? [])]) fn(event);
  };

  const observers = new Set();
  class FakeIntersectionObserver {
    constructor(callback) {
      this.callback = callback;
      this.targets = new Set();
      observers.add(this);
    }
    observe(el) {
      this.targets.add(el);
    }
    unobserve(el) {
      this.targets.delete(el);
    }
    disconnect() {
      this.targets.clear();
      observers.delete(this);
    }
  }

  const elements = new Map();
  const browser = {
    events,
    pageHeight,
    named: (name) => events.filter((event) => event.name === name),
    listenerCount: () =>
      [...winListeners.values(), ...docListeners.values()].reduce((sum, set) => sum + set.size, 0),

    /** A section of the page, placed by its top edge and height in page coordinates. */
    addSection(id, top, height) {
      const el = {
        id,
        getBoundingClientRect() {
          const y = top - win.scrollY;
          return { top: y, bottom: y + height, left: 0, right: 1200, width: 1200, height };
        },
      };
      elements.set(id, el);
      return el;
    },

    /** A link or button. `inside` gives an element nested in it, such as an icon. */
    element({ cta = null, href = null } = {}) {
      const el = {
        getAttribute: (name) => (name === "data-cta" ? cta : name === "href" ? href : null),
        closest: (selector) => (selector === "[data-cta]" && cta ? el : null),
      };
      el.inside = { getAttribute: () => null, closest: (selector) => el.closest(selector) };
      return el;
    },

    click(target, type = "click", button = 0) {
      emit(docListeners, type, { type, button, target });
    },

    /** What the IntersectionObserver would report for the current scroll position. */
    syncObservers() {
      for (const item of [...observers]) {
        const entries = [...item.targets].map((target) => {
          const rect = target.getBoundingClientRect();
          return { target, isIntersecting: rect.bottom > 0 && rect.top < win.innerHeight };
        });
        if (entries.length) item.callback(entries);
      }
    },

    advance(ms) {
      const end = now + ms;
      for (;;) {
        let next = null;
        for (const [id, timer] of timers) {
          if (timer.at <= end && (!next || timer.at < next.timer.at)) next = { id, timer };
        }
        if (!next) break;
        now = next.timer.at;
        if (next.timer.every) next.timer.at += next.timer.every;
        else timers.delete(next.id);
        next.timer.fn();
      }
      now = end;
    },

    scrollTo(y) {
      win.scrollY = y;
      browser.syncObservers();
      emit(winListeners, "scroll");
      browser.advance(16);
    },

    setVisibility(state) {
      doc.visibilityState = state;
      emit(docListeners, "visibilitychange");
    },
  };

  const win = {
    location: { pathname: parsed.pathname, search: parsed.search },
    localStorage: local,
    sessionStorage: session,
    innerHeight: viewHeight,
    innerWidth: 1200,
    scrollY: 0,
    gtag: (...args) => {
      if (args[0] === "event") events.push({ name: args[1], ...args[2] });
    },
    setTimeout(fn, ms = 0) {
      const id = nextId++;
      timers.set(id, { at: now + ms, fn });
      return id;
    },
    clearTimeout: (id) => timers.delete(id),
    setInterval(fn, ms) {
      const id = nextId++;
      timers.set(id, { at: now + ms, fn, every: ms });
      return id;
    },
    clearInterval: (id) => timers.delete(id),
    requestAnimationFrame: (fn) => win.setTimeout(fn, 16),
    cancelAnimationFrame: (id) => timers.delete(id),
    addEventListener: on(winListeners),
    removeEventListener: off(winListeners),
  };
  const doc = {
    visibilityState: "visible",
    documentElement: {
      get scrollHeight() {
        return browser.pageHeight;
      },
      clientHeight: viewHeight,
      clientWidth: 1200,
    },
    body: {
      get scrollHeight() {
        return browser.pageHeight;
      },
    },
    getElementById: (id) => elements.get(id) ?? null,
    addEventListener: on(docListeners),
    removeEventListener: off(docListeners),
  };

  globalThis.window = win;
  globalThis.document = doc;
  if (observer) globalThis.IntersectionObserver = FakeIntersectionObserver;
  else delete globalThis.IntersectionObserver;
  Date.now = () => now;
  return browser;
}

const base = { send_to: GA_ID, transport_type: "beacon" };

// ---------- 1. the events that existed before keep their names and parameters ----------
{
  const browser = makeBrowser({ url: "/" });
  const t = await loadTelemetry();
  t.initAbTelemetry("control");
  t.initAbTelemetry("control");
  same("view: sent once, with the parameters it always had", browser.events, [
    { name: "ab_variant_view", ...base, variant: "control", path: "/", preview: false },
  ]);
  browser.advance(29_000);
  same("dwell: nothing before 30 seconds", browser.named("ab_dwell_30s"), []);
  browser.advance(2_000);
  same("dwell: sent at 30 seconds", browser.named("ab_dwell_30s"), [
    { name: "ab_dwell_30s", ...base, variant: "control" },
  ]);
  browser.advance(120_000);
  same("dwell: sent once", browser.named("ab_dwell_30s").length, 1);

  t.trackCtaClick("control", "resume_header");
  t.trackSpecimenOpen("control", "SPEC-02");
  t.trackResumeDownload("control", "/Mica-BigEagle-Resume.pdf");
  t.trackResumeDownload("control", "/Mica-BigEagle-Resume.pdf", "resume_header");
  same("click, specimen and download: parameters", browser.events.slice(2), [
    { name: "ab_cta_click", ...base, variant: "control", cta: "resume_header" },
    { name: "ab_specimen_open", ...base, variant: "control", specimen_id: "SPEC-02" },
    { name: "ab_resume_download", ...base, variant: "control", pdf: "/Mica-BigEagle-Resume.pdf" },
    {
      name: "ab_resume_download",
      ...base,
      variant: "control",
      pdf: "/Mica-BigEagle-Resume.pdf",
      cta: "resume_header",
    },
  ]);
  same("slug: category names", ["All", "Mobile & Web", "AI Platform"].map(t.ctaSlug), [
    "all",
    "mobile_web",
    "ai_platform",
  ]);
}
{
  const browser = makeBrowser({ url: "/work/?preview=1" });
  const t = await loadTelemetry();
  t.initAbTelemetry("work");
  same("view: preview and path", browser.events, [
    { name: "ab_variant_view", ...base, variant: "work", path: "/work", preview: true },
  ]);
  same("variant: by path and by ?v=", [
    t.resolveAbVariant("/", ""),
    t.resolveAbVariant("/ai/", ""),
    t.resolveAbVariant("/work", "?r=abc"),
    t.resolveAbVariant("/", "?v=AI"),
  ], ["control", "ai", "work", "ai"]);
}

// ---------- 2. the per-application code ----------
{
  const session = makeStorage();
  let browser = makeBrowser({ url: "/ai?r=k7m2-A", session });
  let t = await loadTelemetry();
  t.initAbTelemetry("ai");
  same("ref: taken from the address", browser.events[0]?.ref, "k7m2-A");
  same("ref: kept for the session", session.getItem("ab_ref"), "k7m2-A");

  browser = makeBrowser({ url: "/", session });
  t = await loadTelemetry();
  t.trackCtaClick("control", "nav_work");
  same("ref: on a later page of the same tab", browser.events[0]?.ref, "k7m2-A");

  browser = makeBrowser({ url: "/?r=not%20valid", session });
  t = await loadTelemetry();
  same("ref: a bad code leaves the kept one alone", t.getRef(), "k7m2-A");

  browser = makeBrowser({ url: "/?r=n3w", session });
  t = await loadTelemetry();
  same("ref: a new code replaces the kept one", [t.getRef(), session.getItem("ab_ref")], ["n3w", "n3w"]);

  browser = makeBrowser({ url: "/?r=abcdefghij-12345" });
  t = await loadTelemetry();
  same("ref: 16 characters are accepted", t.getRef(), "abcdefghij-12345");

  for (const bad of ["has space", "abcdefghij-123456", "a_b", "", "<b>", "caf\u00e9", "a.b", "a/b"]) {
    const fresh = makeStorage();
    browser = makeBrowser({ url: `/?r=${encodeURIComponent(bad)}`, session: fresh });
    t = await loadTelemetry();
    t.trackCtaClick("control", "nav_work");
    check(
      `ref: "${bad}" is ignored`,
      t.getRef() === "" && fresh.getItem("ab_ref") === null && !("ref" in browser.events[0]),
    );
  }

  const blocked = makeStorage();
  blocked.blocked = true;
  browser = makeBrowser({ url: "/?r=k7m2", session: blocked });
  t = await loadTelemetry();
  same("ref: still used for this page when storage is blocked", t.getRef(), "k7m2");
}

// ---------- 3. the owner's browser sends nothing ----------
{
  const local = makeStorage();
  const visit = async (url, storage = local) => {
    const browser = makeBrowser({ url, local: storage });
    const t = await loadTelemetry();
    t.initAbTelemetry("control");
    const stop = t.startPageTracking("control");
    browser.addSection("hero", 0, 900);
    browser.click(browser.element({ cta: "resume_header", href: "/Mica-BigEagle-Resume.pdf" }));
    browser.scrollTo(7000);
    browser.advance(40_000);
    stop();
    return browser;
  };
  let browser = await visit("/?owner=1");
  same("owner: nothing is sent on the visit that sets the flag", browser.events, []);
  same("owner: the flag is kept", local.getItem("ab_owner"), "1");
  same("owner: no listener is left on the page", browser.listenerCount(), 0);
  browser = await visit("/work");
  same("owner: nothing is sent on later visits", browser.events, []);
  browser = await visit("/?owner=0");
  check("owner: ?owner=0 sends events again", browser.events.length > 0);
  same("owner: ?owner=0 removes the flag", local.getItem("ab_owner"), null);

  const blocked = makeStorage();
  blocked.blocked = true;
  browser = await visit("/?owner=1", blocked);
  same("owner: nothing is sent when storage is blocked", browser.events, []);
}

// ---------- 4. clicks on [data-cta] elements ----------
{
  const browser = makeBrowser({ url: "/" });
  const t = await loadTelemetry();
  const stop = t.startPageTracking("control");
  const pdf = "/Mica-BigEagle-Resume.pdf";
  const resume = browser.element({ cta: "resume_header", href: pdf });
  const github = browser.element({ cta: "github_hero", href: "https://github.com/Cete4" });
  const copy = browser.element({ cta: "email_copy" });
  const plain = browser.element({ href: "/guides/" });

  browser.click(resume);
  same("click: a resume link sends the download, then the click", browser.events, [
    { name: "ab_resume_download", ...base, variant: "control", pdf, cta: "resume_header" },
    { name: "ab_cta_click", ...base, variant: "control", cta: "resume_header" },
  ]);
  browser.click(github.inside);
  same("click: on an icon inside a link", browser.events.slice(2), [
    { name: "ab_cta_click", ...base, variant: "control", cta: "github_hero" },
  ]);
  browser.click(resume, "auxclick", 1);
  same("click: a middle click on a link counts", browser.events.length, 5);
  browser.click(resume, "auxclick", 2);
  browser.click(copy, "auxclick", 1);
  browser.click(plain);
  browser.click({});
  same("click: right clicks, middle clicks on buttons and untracked elements do not", browser.events.length, 5);
  browser.click(copy);
  same("click: a button", browser.events.at(-1), {
    name: "ab_cta_click",
    ...base,
    variant: "control",
    cta: "email_copy",
  });
  stop();
  browser.click(resume);
  same("click: nothing after stop", browser.events.length, 6);
  same("click: stop removes every listener", browser.listenerCount(), 0);
}

// ---------- 5. section views ----------
{
  const browser = makeBrowser({ url: "/", pageHeight: 12_000 });
  const t = await loadTelemetry();
  browser.addSection("hero", 0, 1000);
  browser.addSection("numbers", 1000, 200);
  browser.addSection("work", 1200, 3000);
  browser.addSection("projects", 4200, 6000);
  browser.addSection("skills", 10_200, 800);
  browser.addSection("contact", 11_000, 700);
  browser.addSection("footer", 11_700, 300);
  // "education" is left out on purpose: a missing section must not break the rest.
  t.startPageTracking("control");
  const seen = () => browser.named("ab_section_view").map((event) => event.section);

  browser.syncObservers();
  browser.advance(999);
  same("section: nothing before one second", seen(), []);
  browser.advance(1);
  same("section: the first screen after one second", browser.named("ab_section_view"), [
    { name: "ab_section_view", ...base, variant: "control", section: "hero" },
  ]);

  browser.scrollTo(600); // numbers is fully on screen, work shows 400 of 1000
  browser.advance(500);
  browser.scrollTo(5000); // gone again before the second was up; projects fills the window
  browser.advance(600);
  same("section: passed in under a second is not counted", seen(), ["hero"]);
  browser.advance(400);
  same("section: a tall section counts when it fills the window", seen(), ["hero", "projects"]);

  browser.scrollTo(10_300); // skills shows 700 of 800
  browser.advance(200);
  browser.setVisibility("hidden");
  browser.advance(5000);
  same("section: not counted while the tab is hidden", seen(), ["hero", "projects"]);
  browser.setVisibility("visible");
  browser.advance(999);
  same("section: the second starts again when the tab is back", seen(), ["hero", "projects"]);
  browser.advance(1);
  same("section: counted once visible for a second", seen(), ["hero", "projects", "skills"]);

  browser.scrollTo(0);
  browser.advance(3000);
  browser.scrollTo(5000);
  browser.advance(3000);
  same("section: once per page load", seen(), ["hero", "projects", "skills"]);
}
{
  const browser = makeBrowser({ url: "/ai", observer: false });
  const t = await loadTelemetry();
  browser.addSection("hero", 0, 900);
  browser.addSection("systems", 900, 4000);
  t.startPageTracking("ai");
  browser.advance(1000);
  browser.scrollTo(1200);
  browser.advance(1000);
  same(
    "section: works without IntersectionObserver",
    browser.named("ab_section_view").map((event) => `${event.variant}:${event.section}`),
    ["ai:hero", "ai:systems"],
  );
}

// ---------- 6. scroll depth ----------
{
  const browser = makeBrowser({ url: "/", pageHeight: 8000 });
  const t = await loadTelemetry();
  t.startPageTracking("control");
  const depths = () => browser.named("ab_scroll_depth").map((event) => event.depth);
  browser.advance(1500);
  same("depth: nothing on a long page before scrolling", depths(), []);
  browser.scrollTo(900);
  same("depth: nothing just short of a quarter", depths(), []);
  browser.scrollTo(1000);
  same("depth: 25", browser.named("ab_scroll_depth"), [
    { name: "ab_scroll_depth", ...base, variant: "control", depth: 25 },
  ]);
  browser.scrollTo(6990);
  same("depth: 50 and 75 on a jump, not yet 100", depths(), [25, 50, 75]);
  browser.scrollTo(6997);
  same("depth: 100 within a few pixels of the bottom", depths(), [25, 50, 75, 100]);
  browser.scrollTo(0);
  browser.scrollTo(7000);
  same("depth: once per page load", depths(), [25, 50, 75, 100]);
}
{
  const browser = makeBrowser({ url: "/work", pageHeight: 1000 });
  const t = await loadTelemetry();
  browser.setVisibility("hidden");
  t.startPageTracking("work");
  const depths = () => browser.named("ab_scroll_depth").map((event) => event.depth);
  browser.advance(5000);
  same("depth: not measured while the tab is hidden", depths(), []);
  browser.setVisibility("visible");
  same("depth: a page that fits the window is seen whole", depths(), [25, 50, 75, 100]);
}
{
  const browser = makeBrowser({ url: "/", pageHeight: 1000 });
  const t = await loadTelemetry();
  t.startPageTracking("control");
  browser.advance(999);
  same("depth: waits a second for the layout", browser.named("ab_scroll_depth").length, 0);
  browser.advance(1);
  same("depth: then measures without a scroll", browser.named("ab_scroll_depth").length, 4);
}

Date.now = realDateNow;

// ---------- 7. the inline script of index.html ----------
const html = read("index.html");
const inline = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)]
  .map((match) => match[1])
  .find((text) => text.includes('gtag("config"'));
const GTAG_SRC = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
check("index.html: the script that configures Google Analytics is there", Boolean(inline));
if (inline) {
  const runInline = (search, local = makeStorage(), session = makeStorage(), pathname = "/") => {
    const scripts = [];
    const document = {
      createElement: (tag) => ({ tag }),
      head: { appendChild: (el) => scripts.push(el) },
    };
    const sandbox = {
      location: { search, pathname },
      localStorage: local,
      sessionStorage: session,
      document,
      URLSearchParams,
      Date,
    };
    sandbox.window = sandbox;
    vm.runInNewContext(inline, sandbox);
    const calls = (sandbox.dataLayer ?? []).map((args) => Array.from(args));
    return {
      config: calls.filter((call) => call[0] === "config").map((call) => call.slice(1)),
      first: calls[0]?.[0],
      disabled: sandbox[`ga-disable-${GA_ID}`] === true,
      loaded: scripts.map((el) => el.src),
      calls: calls.length,
      hasGtag: "gtag" in sandbox,
    };
  };

  let run = runInline("");
  same("index.html: a plain visit configures Google Analytics as before", [run.first, run.config, run.disabled], [
    "js",
    [[GA_ID]],
    false,
  ]);

  const session = makeStorage();
  run = runInline("?r=k7m2", makeStorage(), session);
  same("index.html: the code goes into the configuration", run.config, [[GA_ID, { ref: "k7m2" }]]);
  run = runInline("", makeStorage(), session);
  same("index.html: and stays for the session", run.config, [[GA_ID, { ref: "k7m2" }]]);
  run = runInline("?r=not%20valid");
  same("index.html: a bad code is ignored", run.config, [[GA_ID]]);

  const local = makeStorage();
  run = runInline("?owner=1", local);
  same("index.html: ?owner=1 turns Google Analytics off", [run.disabled, local.getItem("ab_owner")], [true, "1"]);
  run = runInline("?preview=1", local);
  same("index.html: and it stays off on later visits", run.disabled, true);
  run = runInline("?owner=0", local);
  same("index.html: ?owner=0 turns it on again", [run.disabled, local.getItem("ab_owner")], [false, null]);

  const blocked = makeStorage();
  blocked.blocked = true;
  run = runInline("?owner=1&r=k7m2", blocked, blocked);
  same("index.html: both still work for the page when storage is blocked", [run.disabled, run.config], [
    true,
    [[GA_ID, { ref: "k7m2" }]],
  ]);

  // The app, extension and privacy pages promise that nobody is counted: nothing of Google Analytics runs there.
  const standaloneBlock = read("src/main.tsx").match(/const standalone[^{]*\{([\s\S]*?)\n\};/)?.[1] ?? "";
  const standalone = [...standaloneBlock.matchAll(/^\s*"(\/[^"]+)":/gm)].map((match) => match[1]);
  const listBlock = inline.match(/var notCounted = \[([\s\S]*?)\];/)?.[1] ?? "";
  const notCounted = [...listBlock.matchAll(/"([^"]+)"/g)].map((match) => match[1]);
  check("src/main.tsx: its standalone pages can be read", standalone.length >= 9, `found ${standalone.length}`);
  same("index.html: notCounted lists exactly the standalone pages of src/main.tsx", [...notCounted].sort(), [...standalone].sort());
  for (const page of standalone) {
    for (const [pathname, search] of [[page, ""], [`${page}/`, ""], [page, "?r=k7m2&v=ai"], [page, "?owner=0"]]) {
      run = runInline(search, makeStorage(), makeStorage(), pathname);
      same(
        `index.html: ${pathname}${search} loads and sends nothing`,
        [run.loaded, run.calls, run.hasGtag, run.disabled],
        [[], 0, false, true],
      );
    }
  }
  const ownerThere = makeStorage();
  runInline("?owner=1", ownerThere, makeStorage(), "/back-to-live");
  same("index.html: ?owner=1 is still remembered on a page that is not counted", ownerThere.getItem("ab_owner"), "1");
  for (const pathname of ["/", "/ai", "/work", "/work/", "/back-to-live-2"]) {
    run = runInline("", makeStorage(), makeStorage(), pathname);
    same(
      `index.html: ${pathname} is still counted`,
      [run.loaded, run.config, run.disabled],
      [[GTAG_SRC], [[GA_ID]], false],
    );
  }
  check(
    "index.html: no script tag loads Google Analytics by itself",
    !/<script[^>]*\bsrc=[^>]*(?:googletagmanager|google-analytics)/i.test(html),
  );
  for (const file of fs.readdirSync(path.join(ROOT, "src")).filter((name) => name.endsWith(".html"))) {
    check(`src/${file}: has no script`, !/<script\b|googletagmanager|google-analytics\.com/i.test(read(`src/${file}`)));
  }

  for (const shared of ['"ab_owner"', '"ab_ref"', "/^[A-Za-z0-9-]{1,16}$/", GA_ID]) {
    check(
      `index.html and src/abTelemetry.ts both use ${shared}`,
      inline.includes(shared) && telemetrySource.includes(shared),
    );
  }
}

// ---------- 8. the pages and the README agree with src/abTelemetry.ts ----------
{
  const { AB_SECTIONS } = await loadTelemetry();
  const pages = { control: "src/App.tsx", ai: "src/VariantB_AI.tsx", work: "src/VariantC_Scale.tsx" };
  const readme = read("README.md");
  const inReadme = (name) => readme.includes(`\`${name}\``);
  const staticNames = {};
  const SHARED_BUTTONS = [
    "nav_brand",
    "resume_header",
    "resume_footer",
    "email_hero",
    "github_hero",
    "linkedin_hero",
    "footer_guides",
    "footer_compare",
    "footer_llms",
    "footer_ai_json",
    "footer_ga_notice",
  ];

  for (const [variant, file] of Object.entries(pages)) {
    const text = read(file);
    check(`${file}: starts the page tracking`, text.includes(`startPageTracking("${variant}")`));
    for (const id of AB_SECTIONS[variant]) {
      check(`${file}: has the section id "${id}"`, text.includes(`id="${id}"`));
      check(`README.md: lists the section "${id}"`, inReadme(id));
    }
    const resumeLinks = [...text.matchAll(/<a\b[^>]*href=\{[^}]*(?:RESUME_PDF|LINKS\.resume)\}[^>]*>/g)];
    check(`${file}: has its three resume links`, resumeLinks.length === 3, `found ${resumeLinks.length}`);
    for (const [tag] of resumeLinks) {
      check(`${file}: every resume link is tracked`, /data-cta="resume_[a-z]+"/.test(tag), tag);
    }
    const names = [...text.matchAll(/data-cta="([^"]+)"/g)].map((match) => match[1]);
    for (const name of names) {
      check(`README.md: lists the button name "${name}" used in ${file}`, inReadme(name));
    }
    // A button is named by where it sits. The bare names were in use on /ai and /work before 2026-12-26.
    for (const bare of ["email", "github", "linkedin", "resume"]) {
      check(`${file}: no button uses the bare name "${bare}"`, !names.includes(bare));
    }
    // The buttons every page has carry the same name on every page.
    for (const name of SHARED_BUTTONS) {
      check(`${file}: has the button "${name}"`, names.includes(name));
    }
    staticNames[variant] = new Set(names);

    // The footer says that the site uses Google Analytics, and links to Google's page about it.
    const notice = text.match(
      /This site counts visits and clicks with Google Analytics\.\{" "\}\s*<a\b([^>]*)>\s*How Google uses this data\s*<\/a>/,
    );
    check(`${file}: its footer says that the site uses Google Analytics`, Boolean(notice));
    if (notice) {
      const attributes = notice[1];
      check(
        `${file}: the Google Analytics line links to Google's page, tracked as footer_ga_notice`,
        attributes.includes("href={LINKS.analyticsNotice}") &&
          attributes.includes('rel="noreferrer"') &&
          attributes.includes('data-cta="footer_ga_notice"'),
        attributes.replace(/\s+/g, " ").trim(),
      );
      check(
        `${file}: the Google Analytics line is inside the footer`,
        text.indexOf('id="footer"') !== -1 && text.indexOf('id="footer"') < notice.index,
      );
    }
  }
  const apartFromNav = (set) => [...set].filter((name) => !name.startsWith("nav_")).sort();
  same(
    "/ai and /work: the same button names, apart from the navigation",
    apartFromNav(staticNames.ai),
    apartFromNav(staticNames.work),
  );
  check(
    "src/data.ts: the address of Google's page",
    read("src/data.ts").includes('analyticsNotice: "https://policies.google.com/technologies/partner-sites"'),
  );

  const eventNames = [...telemetrySource.matchAll(/sendEvent\("([a-z0-9_]+)"/g)].map((match) => match[1]);
  same("src/abTelemetry.ts: the events it sends", [...new Set(eventNames)].sort(), [
    "ab_cta_click",
    "ab_dwell_30s",
    "ab_resume_download",
    "ab_scroll_depth",
    "ab_section_view",
    "ab_specimen_open",
    "ab_variant_view",
  ]);
  for (const name of eventNames) check(`README.md: lists the event "${name}"`, inReadme(name));
  for (const param of ["variant", "path", "preview", "cta", "pdf", "specimen_id", "section", "depth", "ref"]) {
    check(`README.md: lists the parameter "${param}"`, inReadme(param));
  }
  check(
    "README.md: says that the footers disclose Google Analytics",
    readme.includes("This site counts visits and clicks with Google Analytics."),
  );
  for (const bare of ["email", "github", "linkedin", "resume"]) {
    check(`README.md: says that the bare name "${bare}" was used before 2026-12-26`, inReadme(bare));
  }
}

if (failures.length) {
  console.error(`FAIL: ${failures.length} of ${checks} tracking checks.`);
  for (const failure of failures) console.error(`  [fail] ${failure}`);
  process.exit(1);
}
console.log(`PASS: ${checks} tracking checks (${loads} page loads).`);
