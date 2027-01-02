import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(process.cwd());
const BUILD = path.join(ROOT, "build");
const errors = [];
const warnings = [];

const fail = (msg) => errors.push(msg);
const warn = (msg) => warnings.push(msg);

const readUtf8 = (rel) => fs.readFileSync(path.join(ROOT, rel), "utf8");

// 1. Validate required files in build/
const requiredBuildFiles = [
  "index.html",
  "llms.txt",
  "ai.json",
  "robots.txt",
  "sitemap.xml",
  "favicon.ico",
  "Mica-BigEagle-Resume.pdf",
  "Mica-BigEagle-Resume-AI.pdf",
  "Mica-BigEagle-Resume-Scale.pdf",
  "Micah-BigEagle-Resume.pdf",
  "guides/index.html",
  "compare/index.html",
  "404.html",
  "assets/botanical/hero-desk-botanical.webp",
  "assets/botanical/specimen-fern-plate.webp",
  "assets/botanical/specimen-pothos-corner.webp",
  "assets/botanical/specimen-oak-acorn.webp",
  "assets/botanical/wood-desk-grain.webp",
  "assets/botanical/og-card.png",
  "assets/previews/preview-depthdrop.webp",
  "assets/previews/preview-onesmoke.webp",
  "assets/previews/preview-bedbug.webp",
  "assets/previews/preview-darkpass.webp",
  "assets/previews/preview-eaglecardgames.webp",
  "assets/previews/preview-paydirt.webp",
  "assets/previews/preview-minedefense.webp",
  "assets/previews/preview-trade-filings.webp",
];

for (const rel of requiredBuildFiles) {
  if (!fs.existsSync(path.join(BUILD, rel))) {
    fail(`Missing build artifact: build/${rel}`);
  }
}

// 2. Validate all 9 standalone routes wired in src/main.tsx
const mainTsx = readUtf8("src/main.tsx");
const standaloneRoutes = [
  "/meetmica-privacy",
  "/split-view-tools-privacy",
  "/many-timers-privacy",
  "/many-timers-terms",
  "/back-to-live",
  "/back-to-live-privacy",
  "/studio-dark-privacy",
  "/lifenexus",
  "/lifenexus-privacy",
];
for (const route of standaloneRoutes) {
  if (!mainTsx.includes(`"${route}"`)) {
    fail(`Missing standalone route in src/main.tsx: ${route}`);
  }
}

// 2b. Each standalone page is a real file with its own title and address, and amplify-rules.json serves it
const rules = JSON.parse(readUtf8("amplify-rules.json"));
const ruleFor = (source) => rules.find((rule) => rule.source === source);
const readBuild = (rel) => (fs.existsSync(path.join(BUILD, rel)) ? readUtf8(`build/${rel}`) : "");
const titles = new Set();
for (const route of [...standaloneRoutes, "/ai", "/work"]) {
  const file = `${route.slice(1)}/index.html`;
  const html = readBuild(file);
  const variantPage = route === "/ai" || route === "/work";
  const title = html.match(/<title>([^<]+)<\/title>/)?.[1] ?? "";
  if (!title || titles.has(title)) fail(`build/${file} is missing or has no title of its own`);
  titles.add(title);
  if (!/<meta name="description" content="[^"]+"/.test(html)) fail(`No description in build/${file}`);
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  if (canonical !== (variantPage ? undefined : `https://www.micah-bigeagle.com${route}`)) fail(`Wrong canonical in build/${file}: ${canonical}`);
  if (variantPage && !html.includes('<meta name="robots" content="noindex, follow" />')) fail(`No noindex in build/${file}`);
  for (const source of [route, `${route}/`]) {
    if (ruleFor(source)?.target !== `/${file}` || ruleFor(source)?.status !== "200") fail(`amplify-rules.json does not serve ${source}`);
  }
}
const lastRule = rules.at(-1);
if (lastRule.source !== "/<*>" || lastRule.target !== "/404.html" || lastRule.status !== "404") {
  fail("amplify-rules.json must end with the 404 rule");
}
for (const [, loc] of readUtf8("public/sitemap.xml").matchAll(/<loc>https:\/\/www\.micah-bigeagle\.com([^<]*)<\/loc>/g)) {
  const html = readBuild(path.posix.join(loc.slice(1), "index.html"));
  if (!html.includes(`<link rel="canonical" href="https://www.micah-bigeagle.com${loc}"`)) fail(`sitemap.xml: ${loc} is not its own canonical address`);
  if (/<meta name="robots" content="noindex/.test(html)) fail(`sitemap.xml: ${loc} asks not to be indexed`);
}

// Confirm Starfield.tsx is removed
if (fs.existsSync(path.join(ROOT, "src/Starfield.tsx"))) {
  fail("src/Starfield.tsx should be removed.");
}

// 3. Validate JSON-LD in index.html, guides, compare, and ai.json
const aiJsonText = readUtf8("public/ai.json");
let aiJson;
try {
  aiJson = JSON.parse(aiJsonText);
} catch (err) {
  fail(`Invalid JSON in public/ai.json: ${err.message}`);
}

for (const htmlRel of ["index.html", "public/guides/index.html", "public/compare/index.html"]) {
  const html = readUtf8(htmlRel);
  const match = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  if (!match) {
    fail(`Missing JSON-LD block in ${htmlRel}`);
  } else {
    try {
      JSON.parse(match[1]);
    } catch (err) {
      fail(`Invalid JSON-LD in ${htmlRel}: ${err.message}`);
    }
  }
  if (!html.includes('name="theme-color" content="#FAF6EE"')) {
    fail(`Missing theme-color #FAF6EE in ${htmlRel}`);
  }
}

// 4. Sync check: src/data.ts URLs and specimen count vs llms.txt & ai.json
const dataTs = readUtf8("src/data.ts");
const llmsTxt = readUtf8("public/llms.txt");

if (aiJson && Array.isArray(aiJson.liveProducts)) {
  for (const prod of aiJson.liveProducts) {
    if (!dataTs.includes(prod.url)) {
      fail(`ai.json liveProduct URL missing from src/data.ts: ${prod.name} (${prod.url})`);
    }
    if (!llmsTxt.includes(prod.url)) {
      fail(`ai.json liveProduct URL missing from public/llms.txt: ${prod.name} (${prod.url})`);
    }
  }
}

const specIds = [...dataTs.matchAll(/id:\s*"(SPEC-\d+)"/g)].map((m) => m[1]);
if (specIds.length !== 19) {
  fail(`Expected 19 SPEC IDs in src/data.ts, found ${specIds.length}`);
}

// Verify every /assets/... reference across portfolio source files exists in build/
const appTsx = readUtf8("src/App.tsx");
const stylesCss = readUtf8("src/styles.css");
const variantBTsx = readUtf8("src/VariantB_AI.tsx");
const variantBCss = readUtf8("src/variant-b.css");
const variantCTsx = readUtf8("src/VariantC_Scale.tsx");
const variantCCss = readUtf8("src/variant-c.css");
const combinedSrc = `${dataTs}\n${appTsx}\n${stylesCss}\n${variantBTsx}\n${variantBCss}\n${variantCTsx}\n${variantCCss}`;
const assetRefs = [...new Set([...combinedSrc.matchAll(/\/assets\/[A-Za-z0-9/_.-]+\.(?:webp|png|jpg|svg)/g)].map((m) => m[0]))];
for (const ref of assetRefs) {
  const buildPath = path.join(BUILD, ref.replace(/^\//, ""));
  if (!fs.existsSync(buildPath)) {
    fail(`Referenced asset missing from build/: ${ref}`);
  }
}

// Verify zero unreferenced preview WebPs ship in build/assets/previews
const previewDir = path.join(BUILD, "assets/previews");
if (fs.existsSync(previewDir)) {
  for (const file of fs.readdirSync(previewDir)) {
    const ref = `/assets/previews/${file}`;
    if (!dataTs.includes(ref)) {
      fail(`Unreferenced preview asset in build/assets/previews/: ${file}`);
    }
  }
}

// 5. Forbidden terms / strict exclusions
const forbiddenPatterns = [
  /call-from-santa/i,
  /cs2-trips-2027/i,
  /vegas-2028/i,
  /ba-major-2027/i,
  /rio-iem-2027/i,
  /chicago-2026/i,
  /nexus\.taila2dee2\.ts\.net/i,
  /chromewebstore\.google\.com\/detail\/[^"']*studio-dark/i,
];

// The sites are published under Mica's own name (Mica, 2026-12-26): no company name on any page.
forbiddenPatterns.push(/bigeagle\s+llc/i);
for (const name of fs.readdirSync(path.join(ROOT, "src")).filter((file) => file.endsWith(".html"))) {
  if (/bigeagle\s+llc/i.test(readUtf8(`src/${name}`))) fail(`Company name found in src/${name}`);
}

const lintFiles = [
  "src/App.tsx",
  "src/data.ts",
  "src/schematics.tsx",
  "src/styles.css",
  "src/main.tsx",
  "src/abTelemetry.ts",
  "src/VariantSwitcher.tsx",
  "src/VariantB_AI.tsx",
  "src/variant-b.css",
  "src/VariantC_Scale.tsx",
  "src/variant-c.css",
  "index.html",
  "public/llms.txt",
  "public/ai.json",
  "public/sitemap.xml",
  "public/robots.txt",
  "public/guides/index.html",
  "public/compare/index.html",
];

// 6. Voice & dash lint (Rule 17 & ship-gate)
const clicheWords = [
  "seamless",
  "curated",
  "nestled",
  "vibrant",
  "unforgettable",
  "breathtaking",
  "tapestry",
  "elevate",
  "immerse",
  "delve",
  "moreover",
  "furthermore",
  "testament",
  "hidden gem",
  "must-visit",
];

const deadHrefRe = /href\s*=\s*["']#["']/gi;

for (const rel of lintFiles) {
  const text = readUtf8(rel);
  const isCss = rel.endsWith(".css");

  for (const pat of forbiddenPatterns) {
    if (pat.test(text)) {
      fail(`Forbidden exclusion match (${pat}) in ${rel}`);
    }
  }

  // Zero dead "#" hrefs
  if (deadHrefRe.test(text)) {
    fail(`Dead href="#" found in ${rel}`);
  }

  // Zero raw HTML named entities inside TSX/JSX files (React doesn't decode HTML5 entities like &nearr;)
  if (rel.endsWith(".tsx")) {
    const rawEntities = text.match(/&[a-zA-Z]{2,10};/g) || [];
    if (rawEntities.length > 0) {
      fail(`Raw HTML entity(ies) in ${rel}: ${[...new Set(rawEntities)].join(", ")} (use Unicode instead)`);
    }
  }

  // Zero em-dashes, en-dashes, or HTML entities for them
  const emCount = (text.match(/\u2014|&mdash;|&#8212;/g) || []).length;
  const enCount = (text.match(/\u2013|&ndash;|&#8211;/g) || []).length;
  if (emCount > 0) fail(`Found ${emCount} em-dash(es) in ${rel}`);
  if (enCount > 0) fail(`Found ${enCount} en-dash(es) in ${rel}`);

  // Double-hyphens in prose (" -- ") ignoring CSS custom props (--var) and HTML comments (<!-- -->)
  const stripped = text
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/--[a-zA-Z0-9-]+/g, "");
  const dhCount = (stripped.match(/ -- /g) || []).length;
  if (dhCount > 0 && !isCss) {
    fail(`Found ${dhCount} double-hyphen prose separator(s) (" -- ") in ${rel}`);
  }

  // Brochure cliches (word-boundary check)
  for (const word of clicheWords) {
    const re = new RegExp(`\\b${word}\\b`, "i");
    if (re.test(text)) {
      fail(`Banned brochure cliche "${word}" found in ${rel}`);
    }
  }
}

// 7. Report build weights
function walkSize(dir) {
  let total = 0;
  let files = 0;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      const sub = walkSize(full);
      total += sub.total;
      files += sub.files;
    } else {
      total += fs.statSync(full).size;
      files += 1;
    }
  }
  return { total, files };
}

const buildStats = walkSize(BUILD);
const botanicalStats = walkSize(path.join(BUILD, "assets/botanical"));
const previewStats = walkSize(path.join(BUILD, "assets/previews"));

console.log(`Checked ${lintFiles.length} source/SEO files, ${specIds.length} specimens, ${assetRefs.length} asset refs, ${standaloneRoutes.length} standalone routes.`);
console.log(`Build totals: ${buildStats.files} files, ${(buildStats.total / 1024).toFixed(1)} KB total | botanical: ${(botanicalStats.total / 1024).toFixed(1)} KB | previews: ${(previewStats.total / 1024).toFixed(1)} KB`);

if (warnings.length) {
  console.log("Warnings:");
  for (const w of warnings) console.log(`  [warn] ${w}`);
}

if (errors.length) {
  console.error("FAIL:");
  for (const e of errors) console.error(`  [fail] ${e}`);
  process.exit(1);
}

console.log("PASS: sync, routes, assets, JSON-LD, exclusions, and Rule 17 voice lint all clean.");
