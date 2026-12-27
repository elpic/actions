#!/usr/bin/env node
/**
 * Post-processes the static GitHub Pages build (dist/pages).
 *
 * The Pages build produces a single HTML shell. GitHub Pages serves plain
 * files, so every URL needs its own file or deep links 404. This script:
 *   - writes dist/pages/actions/<slug>/index.html for every action, with
 *     per-page <title>/description/canonical/OG metadata
 *   - writes sitemap.xml (the SSR route is not available on Pages)
 *   - writes 404.html as a client-side fallback
 *   - writes .nojekyll so GitHub Pages serves every asset as-is
 *
 * Run after: vite build --config vite.pages.config.ts (and the pages.html ->
 * index.html rename).
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");
const OUT = join(ROOT, "dist", "pages");
const SITE_URL = (process.env.VITE_SITE_URL || process.env.SITE_URL || "https://elpic-actions.vercel.app").replace(/\/$/, "");

const shellPath = join(OUT, "index.html");
if (!existsSync(shellPath)) {
  console.error(`ERROR: ${shellPath} not found. Run the Pages build first.`);
  process.exit(1);
}

const actions = JSON.parse(readFileSync(join(ROOT, "src", "data", "actions.json"), "utf8"));
const shell = readFileSync(shellPath, "utf8");

const esc = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function pageFor(action) {
  const title = `${action.name} - elpic/actions`;
  const desc = action.description || `The ${action.name} composite GitHub Action from elpic/actions.`;
  const url = `${SITE_URL}/actions/${action.slug}/`;

  return shell
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(title)}</title>`)
    .replace(
      /(<meta\s+name="description"\s+content=")[\s\S]*?(")/,
      `$1${esc(desc)}$2`,
    )
    .replace(
      /(<meta\s+property="og:title"\s+content=")[\s\S]*?(")/,
      `$1${esc(title)}$2`,
    )
    .replace(
      /(<meta\s+property="og:description"\s+content=")[\s\S]*?(")/,
      `$1${esc(desc)}$2`,
    )
    .replace(/(<meta\s+property="og:url"\s+content=")[\s\S]*?(")/, `$1${esc(url)}$2`)
    .replace(/(<meta\s+property="og:type"\s+content=")[\s\S]*?(")/, `$1article$2`)
    .replace(
      /(<meta\s+name="twitter:title"\s+content=")[\s\S]*?(")/,
      `$1${esc(title)}$2`,
    )
    .replace(
      /(<meta\s+name="twitter:description"\s+content=")[\s\S]*?(")/,
      `$1${esc(desc)}$2`,
    )
    .replace(/(<link\s+rel="canonical"\s+href=")[\s\S]*?(")/, `$1${esc(url)}$2`);
}

for (const action of actions) {
  const dir = join(OUT, "actions", action.slug);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "index.html"), pageFor(action));
}

// Point the homepage metadata at the deploy domain too.
const homeUrl = `${SITE_URL}/`;
const home = shell
  .replace(/(<meta\s+property="og:url"\s+content=")[\s\S]*?(")/, `$1${esc(homeUrl)}$2`)
  .replace(/(<link\s+rel="canonical"\s+href=")[\s\S]*?(")/, `$1${esc(homeUrl)}$2`);
writeFileSync(shellPath, home);

const entries = [
  { path: "/", changefreq: "weekly", priority: "1.0" },
  ...actions.map((a) => ({
    path: `/actions/${a.slug}/`,
    changefreq: "monthly",
    priority: "0.7",
  })),
];
const sitemap =
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  entries
    .map(
      (e) =>
        `  <url>\n    <loc>${SITE_URL}${e.path}</loc>\n    <changefreq>${e.changefreq}</changefreq>\n    <priority>${e.priority}</priority>\n  </url>`,
    )
    .join("\n") +
  `\n</urlset>\n`;
writeFileSync(join(OUT, "sitemap.xml"), sitemap);

writeFileSync(join(OUT, "404.html"), home);
writeFileSync(join(OUT, ".nojekyll"), "");

console.log(
  `Generated ${actions.length} action pages, sitemap.xml, 404.html and .nojekyll in dist/pages`,
);
