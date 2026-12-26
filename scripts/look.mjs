// A look at the built site in a real browser (Chromium, driven by Playwright). Made for GitHub Actions.
//
//   npm run build
//   npm install --no-save playwright && npx playwright install --with-deps chromium
//   node scripts/look.mjs
//
// It serves build/ the way Amplify does (an unknown path falls back to index.html), then:
//   1. takes pictures of /, /ai and /work at three widths: the full page, the first screen, the footer
//      and a close view of the footer line about Google Analytics;
//   2. proves the visitor tracking by reading window.dataLayer after real scrolling and clicking.
//      Nothing is sent to Google: requests to googletagmanager.com and google-analytics.com, like every
//      other address outside this site, are answered here with an empty reply and never leave the machine;
//   3. proves that the app, extension and privacy pages load no Google Analytics and send nothing;
//   4. writes look-out/results.json next to the pictures and exits with 1 when a check failed.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { preview } from "vite";
import { chromium } from "playwright";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "look-out");
const GA_ID = "G-B6KTLNTBQH";
const PORT = 4173;
const BASE = `http://127.0.0.1:${PORT}`;
const NOTICE = "This site counts visits and clicks with Google Analytics. How Google uses this data.";

const SITES = [
  { key: "control", path: "/", variant: "control", pdf: "/Mica-BigEagle-Resume.pdf", notes: ".plate-card .btn-notes" },
  { key: "ai", path: "/ai", variant: "ai", pdf: "/Mica-BigEagle-Resume-AI.pdf", notes: ".vb-spotlight-card" },
  { key: "work", path: "/work", variant: "work", pdf: "/Mica-BigEagle-Resume-Scale.pdf", notes: ".vc-gallery-tile" },
];
const WIDTHS = [
  { width: 390, height: 844 },
  { width: 960, height: 900 },
  { width: 1920, height: 1080 },
];
const DESKTOP = { name: "at 1280", viewport: { width: 1280, height: 800 }, resume: "resume_header" };
const PHONE = { name: "at 390", viewport: { width: 390, height: 844 }, resume: null };

const checks = [];
const problems = [];
const answeredHere = {};
const results = { ok: false, commit: process.env.GITHUB_SHA ?? null, failed: [], tracking: {}, layout: [], pictures: [] };

function check(name, ok, detail) {
  const entry = { name, ok: Boolean(ok) };
  if (!entry.ok && detail !== undefined) entry.detail = detail;
  checks.push(entry);
  if (!entry.ok) {
    console.error(`  [fail] ${name}${detail === undefined ? "" : `: ${typeof detail === "string" ? detail : JSON.stringify(detail)}`}`);
  }
}

/** A browser context in which nothing outside this site is reached: such requests get an empty reply. */
async function newContext(browser, options) {
  const context = await browser.newContext({ deviceScaleFactor: 1, ...options });
  await context.route(
    (url) => url.origin !== BASE,
    async (route) => {
      const request = route.request();
      const host = new URL(request.url()).hostname;
      answeredHere[host] = (answeredHere[host] ?? 0) + 1;
      await route.fulfill({
        status: 200,
        contentType: request.resourceType() === "script" ? "application/javascript" : "text/html",
        body: "",
      });
    },
  );
  return context;
}

/** Console errors, page errors and failed or refused requests to this site all count as problems. */
function watch(page, label) {
  page.on("console", (message) => {
    if (message.type() !== "error") return;
    problems.push({ where: label, kind: "console error", text: message.text().slice(0, 400) });
  });
  page.on("pageerror", (error) => {
    problems.push({ where: label, kind: "page error", text: String(error).slice(0, 400) });
  });
  page.on("requestfailed", (request) => {
    if (!request.url().startsWith(BASE)) return;
    problems.push({ where: label, kind: "failed request", text: `${request.url()} ${request.failure()?.errorText ?? ""}` });
  });
  page.on("response", (response) => {
    if (!response.url().startsWith(BASE) || response.status() < 400) return;
    problems.push({ where: label, kind: "refused request", text: `${response.url()} ${response.status()}` });
  });
}

async function open(context, label, address) {
  const page = await context.newPage();
  watch(page, label);
  await page.goto(`${BASE}${address}`, { waitUntil: "networkidle" });
  return page;
}

const toTop = (page) => page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));

/** Scrolls to the bottom in steps of a share of the window, pausing at every step. */
async function scrollThrough(page, { pause, share }) {
  for (let guard = 0; guard < 300; guard += 1) {
    const state = await page.evaluate((stepShare) => {
      const step = Math.max(200, Math.round(window.innerHeight * stepShare));
      const end = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      const next = Math.min(end, Math.round(window.scrollY) + step);
      window.scrollTo({ top: next, behavior: "instant" });
      return { next, end };
    }, share);
    await page.waitForTimeout(pause);
    if (state.next >= state.end) return;
  }
}

/** Clicks the first visible match. A link that opens a new tab gets its tab closed again. */
async function clickTracked(page, context, selector) {
  const matches = page.locator(selector);
  const count = await matches.count();
  for (let i = 0; i < count; i += 1) {
    const item = matches.nth(i);
    if (!(await item.isVisible())) continue;
    const name = await item.getAttribute("data-cta");
    const opensTab = (await item.getAttribute("target")) === "_blank";
    const tab = opensTab ? context.waitForEvent("page", { timeout: 8000 }).catch(() => null) : null;
    await item.click();
    const opened = tab ? await tab : null;
    if (opened) await opened.close().catch(() => {});
    await page.bringToFront().catch(() => {});
    await page.waitForTimeout(300);
    return { name, newTab: Boolean(opened) };
  }
  return { name: null, newTab: false };
}

/** window.dataLayer as plain lists: ["js", ...], ["config", id, params], ["event", name, params]. */
async function readLayer(page) {
  const layer = await page.evaluate(() =>
    Array.from(window.dataLayer || []).map((entry) =>
      Array.from(entry).map((item) => (item instanceof Date ? "(date)" : item)),
    ),
  );
  return {
    events: layer.filter((entry) => entry[0] === "event").map((entry) => ({ name: entry[1], ...(entry[2] ?? {}) })),
    config: layer.filter((entry) => entry[0] === "config").map((entry) => entry.slice(1)),
  };
}

const gaDisabled = (page) => page.evaluate((id) => window[`ga-disable-${id}`] === true, GA_ID);

// ---------- 2. the tracking, in a real browser ----------

async function trackingPass(browser, site, view) {
  const label = `${site.path} ${view.name}`;
  console.log(`tracking: ${label}`);
  const context = await newContext(browser, { viewport: view.viewport });
  const page = await open(context, label, site.path);
  await page.waitForTimeout(1500);
  await scrollThrough(page, { pause: 1300, share: 0.75 });
  await toTop(page);
  await page.waitForTimeout(400);

  const resume = await clickTracked(page, context, view.resume ? `[data-cta="${view.resume}"]` : '[data-cta^="resume_"]');
  const github = await clickTracked(page, context, '[data-cta="github_hero"]');
  await page.locator(site.notes).first().click();
  await page.waitForTimeout(400);
  await page.keyboard.press("Escape");
  await page.waitForTimeout(400);

  const { events, config } = await readLayer(page);
  await context.close();

  const named = (name) => events.filter((event) => event.name === name);
  const sections = named("ab_section_view").map((event) => event.section);
  const depths = named("ab_scroll_depth").map((event) => event.depth);
  const clicks = named("ab_cta_click").map((event) => event.cta);
  const downloads = named("ab_resume_download");
  results.tracking[label] = {
    events: events.map((event) => event.name),
    sections,
    depths,
    clicks,
    resume,
    github,
    specimens: named("ab_specimen_open").map((event) => event.specimen_id),
    config,
  };

  check(`${label}: Google Analytics is configured once, without a code`, config.length === 1 && config[0].length === 1 && config[0][0] === GA_ID, config);
  check(`${label}: every event is ours`, events.length > 0 && events.every((event) => event.name.startsWith("ab_")), events.map((event) => event.name));
  check(
    `${label}: every event uses the beacon transport, goes to ${GA_ID} and names the page`,
    events.every((event) => event.transport_type === "beacon" && event.send_to === GA_ID && event.variant === site.variant),
    events.filter((event) => event.transport_type !== "beacon" || event.send_to !== GA_ID || event.variant !== site.variant),
  );
  check(`${label}: no event carries a code`, events.every((event) => !("ref" in event)));
  const views = named("ab_variant_view");
  check(
    `${label}: ab_variant_view, once, with path and preview`,
    views.length === 1 && views[0].path === site.path && views[0].preview === false,
    views,
  );
  check(`${label}: at least four ab_section_view`, new Set(sections).size >= 4, sections);
  check(`${label}: ab_section_view for the first screen and the footer`, sections.includes("hero") && sections.includes("footer"), sections);
  check(`${label}: no section is reported twice`, new Set(sections).size === sections.length, sections);
  check(`${label}: ab_scroll_depth 25, 50, 75 and 100, once each`, JSON.stringify(depths) === "[25,50,75,100]", depths);
  check(`${label}: the resume link was found and opened a new tab`, Boolean(resume.name) && resume.newTab, resume);
  if (view.resume) check(`${label}: the resume link in the top bar is ${view.resume}`, resume.name === view.resume, resume);
  check(`${label}: ab_cta_click for ${resume.name}`, clicks.filter((cta) => cta === resume.name).length === 1, clicks);
  check(
    `${label}: ab_resume_download with the PDF and the button`,
    downloads.length === 1 && downloads[0].pdf === site.pdf && downloads[0].cta === resume.name,
    downloads,
  );
  check(`${label}: GitHub was found and opened a new tab`, github.name === "github_hero" && github.newTab, github);
  check(`${label}: ab_cta_click for github_hero`, clicks.filter((cta) => cta === "github_hero").length === 1, clicks);
  const specimens = named("ab_specimen_open");
  check(
    `${label}: ab_specimen_open for the project that was opened`,
    specimens.length === 1 && /^SPEC-\d\d$/.test(specimens[0].specimen_id ?? ""),
    specimens,
  );
}

async function refPass(browser) {
  console.log("tracking: ?r=");
  let context = await newContext(browser, { viewport: DESKTOP.viewport });
  let page = await open(context, "/ai?r=test-1", "/ai?r=test-1");
  await page.waitForTimeout(1500);
  await scrollThrough(page, { pause: 150, share: 1.5 });
  await toTop(page);
  await clickTracked(page, context, '[data-cta="github_hero"]');
  let layer = await readLayer(page);
  check("?r=test-1: events were sent", layer.events.length >= 5, layer.events.map((event) => event.name));
  check("?r=test-1: ref is on every event", layer.events.every((event) => event.ref === "test-1"), layer.events.filter((event) => event.ref !== "test-1"));
  check(
    "?r=test-1: ref is in the config call",
    layer.config.length === 1 && layer.config[0][0] === GA_ID && layer.config[0][1]?.ref === "test-1",
    layer.config,
  );
  check("?r=test-1: the code stays in the address", new URL(page.url()).searchParams.get("r") === "test-1", page.url());
  results.tracking["/ai?r=test-1"] = { events: layer.events.map((event) => event.name), config: layer.config };

  // The same tab, a later page without the code in its address.
  await page.goto(`${BASE}/work`, { waitUntil: "networkidle" });
  await page.waitForTimeout(1500);
  layer = await readLayer(page);
  check(
    "?r=test-1: ref is kept for a later page in the same tab",
    layer.events.length > 0 && layer.events.every((event) => event.ref === "test-1") && layer.config[0]?.[1]?.ref === "test-1",
    layer,
  );
  await context.close();

  context = await newContext(browser, { viewport: DESKTOP.viewport });
  page = await open(context, "/?r=bad code!", "/?r=bad%20code!");
  await page.waitForTimeout(1500);
  layer = await readLayer(page);
  check(
    "a code with other characters is ignored",
    layer.events.length > 0 && layer.events.every((event) => !("ref" in event)) && layer.config.length === 1 && layer.config[0].length === 1,
    layer,
  );
  await context.close();
}

async function ownerPass(browser) {
  console.log("tracking: ?owner=");
  const context = await newContext(browser, { viewport: DESKTOP.viewport });
  const useThePage = async (page) => {
    await page.waitForTimeout(1500);
    await scrollThrough(page, { pause: 150, share: 1.5 });
    await toTop(page);
    await clickTracked(page, context, '[data-cta="resume_header"]');
    await clickTracked(page, context, '[data-cta="github_hero"]');
    return { layer: await readLayer(page), disabled: await gaDisabled(page) };
  };

  let page = await open(context, "/?owner=1", "/?owner=1");
  let seen = await useThePage(page);
  check("?owner=1: no event at all is pushed", seen.layer.events.length === 0, seen.layer.events);
  check("?owner=1: the ga-disable flag is set", seen.disabled === true);
  await page.close();

  page = await open(context, "/work after ?owner=1", "/work");
  seen = await useThePage(page);
  check("after ?owner=1: still no event on a later visit", seen.layer.events.length === 0, seen.layer.events);
  check("after ?owner=1: the ga-disable flag is still set", seen.disabled === true);
  await page.close();

  page = await open(context, "/?owner=0", "/?owner=0");
  seen = await useThePage(page);
  const names = seen.layer.events.map((event) => event.name);
  check(
    "?owner=0: events flow again",
    ["ab_variant_view", "ab_section_view", "ab_scroll_depth", "ab_cta_click", "ab_resume_download"].every((name) => names.includes(name)),
    names,
  );
  check("?owner=0: the ga-disable flag is gone", seen.disabled === false);
  results.tracking["?owner=1, then ?owner=0"] = { eventsAfterOwner0: names };
  await context.close();
}

// ---------- 3. the pages that are not counted ----------

async function notCountedPass(browser) {
  const main = fs.readFileSync(path.join(ROOT, "src", "main.tsx"), "utf8");
  const block = main.match(/const standalone[^{]*\{([\s\S]*?)\n\};/)?.[1] ?? "";
  const pages = [...block.matchAll(/^\s*"(\/[^"]+)":/gm)].map((match) => match[1]);
  check("not counted: the standalone pages were found in src/main.tsx", pages.length >= 9, pages);

  // One context for all: a visitor who was counted on the home page goes on to these pages.
  const context = await newContext(browser, { viewport: DESKTOP.viewport });
  let outside = [];
  context.on("request", (request) => {
    if (!request.url().startsWith(BASE) && /^https?:/.test(request.url())) outside.push(request.url());
  });
  const gtagLoads = () => outside.filter((url) => url.startsWith("https://www.googletagmanager.com/gtag/js")).length;

  const home = await open(context, "/ before the pages that are not counted", "/");
  check("counted: the home page asks for gtag.js once", gtagLoads() === 1, outside);
  outside = [];
  await home.locator('[data-cta="footer_privacy_back_to_live"]').click();
  await home.waitForURL(`${BASE}/back-to-live-privacy`);
  await home.waitForLoadState("networkidle");
  await home.waitForTimeout(1000);
  check("not counted: nothing is asked for after the footer link to a privacy page", outside.length === 0, outside);
  await home.close();

  for (const address of [...pages, "/back-to-live/", "/back-to-live?r=test-1&v=ai"]) {
    console.log(`not counted: ${address}`);
    outside = [];
    const page = await open(context, address, address);
    await scrollThrough(page, { pause: 150, share: 0.75 });
    await page.mouse.click(5, 5);
    await page.waitForTimeout(1500);
    const seen = await page.evaluate(() => ({
      heading: document.querySelector("h1")?.textContent?.trim() ?? "",
      portfolio: Boolean(document.getElementById("root")),
      gtag: typeof window.gtag,
      layer: (window.dataLayer ?? []).length,
      state: "__AB_STATE__" in window,
      scripts: [...document.scripts].map((el) => el.src).filter(Boolean),
    }));
    seen.disabled = await gaDisabled(page);
    seen.outside = [...outside];
    results.tracking[`not counted ${address}`] = seen;
    check(`${address}: the page itself is shown`, seen.heading !== "" && !seen.portfolio, seen);
    check(`${address}: no request leaves the site`, outside.length === 0, outside);
    check(
      `${address}: Google Analytics is not there and nothing is recorded`,
      seen.gtag === "undefined" && seen.layer === 0 && !seen.state && seen.disabled === true,
      seen,
    );
    await page.close();
  }

  // And the same visitor is counted again on the pages that do count.
  for (const site of SITES) {
    outside = [];
    const page = await open(context, `${site.path} after the pages that are not counted`, site.path);
    await page.waitForTimeout(1500);
    const { events, config } = await readLayer(page);
    check(
      `${site.path}: still counted after a visit to those pages`,
      gtagLoads() === 1 && config.length === 1 && config[0].length === 1 && events.some((event) => event.name === "ab_variant_view"),
      { outside, config, events: events.map((event) => event.name) },
    );
    await page.close();
  }
  await context.close();
}

// ---------- 1. the pictures ----------

async function picturePass(browser, site, size) {
  const label = `${site.path} at ${size.width}`;
  console.log(`pictures: ${label}`);
  const context = await newContext(browser, { viewport: size });
  const page = await open(context, `picture ${label}`, site.path);
  await page.evaluate(() => document.fonts.ready.then(() => true));
  await page.waitForTimeout(1500);
  // Once down and back, so that everything that appears or counts up on scroll has done so.
  await scrollThrough(page, { pause: 250, share: 0.75 });
  await toTop(page);
  await page.waitForTimeout(1600);

  const layout = await page.evaluate(() => {
    const round = (n) => Math.round(n * 10) / 10;
    const rectOf = (el) => {
      const r = el.getBoundingClientRect();
      return {
        left: round(r.left),
        right: round(r.right),
        top: round(r.top + window.scrollY),
        bottom: round(r.bottom + window.scrollY),
        width: round(r.width),
        height: round(r.height),
      };
    };
    const footer = document.getElementById("footer");
    const link = footer?.querySelector('[data-cta="footer_ga_notice"]');
    const note = link?.closest("p");
    if (!footer || !link || !note) return null;
    const style = getComputedStyle(note);
    const noteRect = rectOf(note);
    const others = [...note.parentElement.children]
      .filter((el) => el !== note)
      .map((el) => ({ what: String(el.className || el.tagName.toLowerCase()), rect: rectOf(el) }))
      .filter(({ rect }) => rect.width > 0 && rect.height > 0);
    const touching = others
      .filter(
        ({ rect }) =>
          rect.left < noteRect.right - 1 &&
          rect.right > noteRect.left + 1 &&
          rect.top < noteRect.bottom - 1 &&
          rect.bottom > noteRect.top + 1,
      )
      .map(({ what }) => what);
    const gaps = others.filter(({ rect }) => rect.bottom <= noteRect.top + 1).map(({ rect }) => noteRect.top - rect.bottom);
    const lineHeight = parseFloat(style.lineHeight) || parseFloat(style.fontSize) * 1.5;
    return {
      viewWidth: document.documentElement.clientWidth,
      pageWidth: document.documentElement.scrollWidth,
      pageHeight: document.documentElement.scrollHeight,
      footer: rectOf(footer),
      note: noteRect,
      link: rectOf(link),
      text: note.textContent.replace(/\s+/g, " ").trim(),
      lines: Math.round(noteRect.height / lineHeight),
      linkPieces: link.getClientRects().length,
      fontSize: style.fontSize,
      linkUnderlined: getComputedStyle(link).textDecorationLine.includes("underline"),
      gapAbove: gaps.length ? round(Math.min(...gaps)) : null,
      touching,
    };
  });
  results.layout.push({ page: site.path, width: size.width, ...layout });
  check(`${label}: the footer has the Google Analytics line`, Boolean(layout));
  if (!layout) {
    await context.close();
    return;
  }
  check(`${label}: the line reads as intended`, layout.text === NOTICE, layout.text);
  check(`${label}: the page does not scroll sideways`, layout.pageWidth <= layout.viewWidth, { pageWidth: layout.pageWidth, viewWidth: layout.viewWidth });
  check(
    `${label}: the line stays inside the window`,
    layout.note.left >= 0 && layout.note.right <= layout.viewWidth + 0.5 && layout.link.right <= layout.viewWidth + 0.5,
    { note: layout.note, link: layout.link, viewWidth: layout.viewWidth },
  );
  check(`${label}: the line touches nothing else in the footer`, layout.touching.length === 0, layout.touching);
  check(`${label}: the line is three lines at most`, layout.lines >= 1 && layout.lines <= 3, layout.lines);
  check(`${label}: the link is underlined`, layout.linkUnderlined);

  const cdp = await context.newCDPSession(page);
  const shrink = size.width <= 500 ? 2 : Math.min(1, 1000 / size.width);
  const take = async (kind, clip, scale) => {
    const file = `${site.key}-${size.width}-${kind}.jpg`;
    const { data } = await cdp.send("Page.captureScreenshot", {
      format: "jpeg",
      quality: 80,
      captureBeyondViewport: true,
      clip: { ...clip, scale },
    });
    const bytes = Buffer.from(data, "base64");
    fs.writeFileSync(path.join(OUT, file), bytes);
    results.pictures.push({
      file,
      page: site.path,
      width: size.width,
      kind,
      pixels: `${Math.round(clip.width * scale)}x${Math.round(clip.height * scale)}`,
      kilobytes: Math.round(bytes.length / 1024),
    });
  };
  const wide = layout.viewWidth;

  await take("first-screen", { x: 0, y: 0, width: wide, height: size.height }, shrink);

  const footerTop = Math.max(0, layout.footer.top - 24);
  await take("footer", { x: 0, y: footerTop, width: wide, height: layout.pageHeight - footerTop }, shrink);

  // The line itself with what is around it, at full size (twice the size on a phone), so the small print can be read.
  const lineScale = size.width <= 500 ? 2 : 1;
  const lineWidth = Math.min(wide, 1000 / lineScale);
  const lineLeft = Math.max(0, Math.min(layout.note.left - 24, wide - lineWidth));
  const lineTop = Math.max(0, layout.note.top - 70);
  await take(
    "footer-line",
    { x: lineLeft, y: lineTop, width: lineWidth, height: Math.min(layout.pageHeight, layout.note.bottom + 70) - lineTop },
    lineScale,
  );

  // The full page, in parts when it is very tall (one picture cannot be taller than the browser can draw).
  const PART = 7000;
  if (layout.pageHeight <= 2 * PART) {
    await take("full", { x: 0, y: 0, width: wide, height: layout.pageHeight }, 1);
  } else {
    for (let top = 0, part = 1; top < layout.pageHeight; top += PART, part += 1) {
      await take(`full-part${part}`, { x: 0, y: top, width: wide, height: Math.min(PART, layout.pageHeight - top) }, 1);
    }
  }
  await context.close();
}

// ---------- run ----------

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

let server = null;
let browser = null;
try {
  server = await preview({ root: ROOT, logLevel: "warn", preview: { host: "127.0.0.1", port: PORT, strictPort: true } });
  browser = await chromium.launch();
  results.browser = `Chromium ${browser.version()}`;

  for (const site of SITES) await trackingPass(browser, site, DESKTOP);
  for (const site of SITES) await trackingPass(browser, site, PHONE);
  await refPass(browser);
  await ownerPass(browser);
  await notCountedPass(browser);
  for (const site of SITES) {
    for (const size of WIDTHS) await picturePass(browser, site, size);
  }

  check("no console error, page error or failed request on this site", problems.length === 0, problems.slice(0, 20));
  const googleHosts = Object.keys(answeredHere).filter((host) => /google-analytics\.com$|googletagmanager\.com$|doubleclick\.net$/.test(host));
  check(
    "the only request toward Google is the gtag.js script itself, answered here with an empty file",
    googleHosts.length === 1 && googleHosts[0] === "www.googletagmanager.com",
    answeredHere,
  );
} catch (error) {
  check("the look ran to the end", false, String(error?.stack ?? error).slice(0, 1500));
} finally {
  await browser?.close().catch(() => {});
  await server?.close?.().catch(() => {});
}

results.failed = checks.filter((entry) => !entry.ok);
results.ok = results.failed.length === 0;
results.checks = checks;
results.problems = problems;
results.answeredHereInsteadOfTheNetwork = answeredHere;
fs.writeFileSync(path.join(OUT, "results.json"), `${JSON.stringify(results, null, 2)}\n`);

console.log(`${results.pictures.length} pictures and results.json in ${OUT}`);
if (!results.ok) {
  console.error(`FAIL: ${results.failed.length} of ${checks.length} checks.`);
  process.exit(1);
}
console.log(`PASS: ${checks.length} checks in a real browser (${results.browser}).`);
process.exit(0);
