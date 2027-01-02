// Runs at the end of `npm run build`. Writes real HTML files for the addresses that used to be drawn by
// JavaScript only, so that a crawler gets each page's own title, canonical address and words:
//   1. build/<name>/index.html for every src/<name>.html (the app, extension and privacy pages);
//   2. build/ai/index.html and build/work/index.html: the same app as index.html, with their own title and
//      "noindex" in the HTML itself (src/main.tsx says the same once it runs);
//   3. build/404.html comes from public/404.html as it is.
// Amplify needs a rule per address to serve them: amplify-rules.json (README.md, "Addresses and search engines").
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const BUILD = path.join(ROOT, "build");

function write(name, html) {
  fs.mkdirSync(path.join(BUILD, name), { recursive: true });
  fs.writeFileSync(path.join(BUILD, name, "index.html"), html);
}

const pages = fs.readdirSync(path.join(ROOT, "src")).filter((file) => file.endsWith(".html"));
for (const file of pages) write(file.replace(/\.html$/, ""), fs.readFileSync(path.join(ROOT, "src", file), "utf8"));

// Title and description of the two variants are read from src/main.tsx, where they are set for the browser.
const main = fs.readFileSync(path.join(ROOT, "src", "main.tsx"), "utf8");
const home = fs.readFileSync(path.join(BUILD, "index.html"), "utf8");
const escape = (text) => text.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

function swap(html, pattern, replacement, what) {
  if (!pattern.test(html)) throw new Error(`static-pages: ${what} not found`);
  return html.replace(pattern, () => replacement);
}

for (const variant of ["ai", "work"]) {
  const block = main.split(`variant === "${variant}") {`)[1] ?? "";
  const title = block.match(/document\.title = "([^"]+)"/)?.[1];
  const description = block.match(/"description",\s*"([^"]+)"/)?.[1];
  if (!title || !description) throw new Error(`static-pages: title or description of /${variant} not found in src/main.tsx`);
  let html = swap(home, /<title>[^<]*<\/title>/, `<title>${escape(title)}</title>`, "title");
  html = swap(html, /<meta name="description"[^>]*>/, `<meta name="description" content="${escape(description)}" />`, "description");
  // A page that asks not to be indexed names no other page as its canonical address.
  html = swap(html, /<link rel="canonical"[^>]*>/, '<meta name="robots" content="noindex, follow" />', "canonical");
  write(variant, html);
}

console.log(`static-pages: wrote ${pages.length} standalone pages, /ai and /work.`);
