#!/usr/bin/env node
/**
 * Post-processes the static GitHub Pages build (dist/pages).
 *
 * The Pages build produces a single HTML shell. GitHub Pages serves plain
 * files, so every URL needs its own file or deep links 404. This script:
 *   - writes dist/pages/actions/<slug>/index.html for every action, with
 *     per-page <title>/description/canonical/OG metadata
 *   - writes sitemap.xml (the SSR route is not available on Pages)
 *   - writes llms.txt and llms-full.txt for LLM crawlers
 *   - writes 404.html as a client-side fallback
 *   - writes .nojekyll so GitHub Pages serves every asset as-is
 *
 * Run after: vite build --config vite.pages.config.ts (and the pages.html ->
 * index.html rename).
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");
const OUT = join(ROOT, "dist", "pages");
const SITE_URL = (
  process.env.VITE_SITE_URL ||
  process.env.SITE_URL ||
  "https://actions.getbp.dev"
).replace(/\/$/, "");

const shellPath = join(OUT, "index.html");
if (!existsSync(shellPath)) {
  console.error(`ERROR: ${shellPath} not found. Run the Pages build first.`);
  process.exit(1);
}

const actions = JSON.parse(readFileSync(join(ROOT, "src", "data", "actions.json"), "utf8"));
const shell = readFileSync(shellPath, "utf8");
const ssrPath = join(ROOT, "dist", "ssr", "render-static.mjs");
if (!existsSync(ssrPath)) {
  console.error(`ERROR: ${ssrPath} not found. Run vite build --config vite.ssr.config.ts first.`);
  process.exit(1);
}
const {
  renderHome,
  renderAction,
  renderGuide,
  renderGuidesIndex,
  GUIDES,
  actionFaq,
  actionSeoTitle,
  actionSeoDescription,
} = await import(pathToFileURL(ssrPath).href);

const esc = (s) =>
  String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const jsonLd = (obj) =>
  `<script type="application/ld+json">${JSON.stringify(obj).replace(/</g, "\\u003c")}</script>`;

function actionJsonLd(action, url) {
  const title = actionSeoTitle(action);
  const desc = actionSeoDescription(action);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "TechArticle",
        headline: title,
        description: desc,
        url,
        mainEntityOfPage: url,
        isPartOf: { "@type": "WebSite", name: "elpic/actions", url: SITE_URL },
        about: {
          "@type": "SoftwareSourceCode",
          name: action.name,
          description: desc,
          codeRepository: "https://github.com/elpic/actions",
          programmingLanguage: "YAML",
          applicationCategory: "DeveloperApplication",
          operatingSystem: "GitHub Actions",
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
          {
            "@type": "ListItem",
            position: 2,
            name: action.category,
            item: `${SITE_URL}/#categories`,
          },
          { "@type": "ListItem", position: 3, name: action.name, item: url },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: actionFaq(action).map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: { "@type": "Answer", text: item.a },
        })),
      },
    ],
  };
}

function guideJsonLd(guide, url) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "TechArticle",
        headline: guide.metaTitle,
        description: guide.description,
        url,
        mainEntityOfPage: url,
        dateModified: guide.updated,
        isPartOf: { "@type": "WebSite", name: "elpic/actions", url: `${SITE_URL}/` },
        author: { "@type": "Organization", name: "elpic", url: "https://github.com/elpic" },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: "Guides", item: `${SITE_URL}/guides/` },
          { "@type": "ListItem", position: 3, name: guide.title, item: url },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: guide.faq.map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: { "@type": "Answer", text: item.a },
        })),
      },
    ],
  };
}

function guidesIndexJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        name: "GitHub Actions guides",
        url: `${SITE_URL}/guides/`,
        description:
          "End-to-end GitHub Actions guides for Go CI, Node.js CI, Python CI, and Docker image publishing with elpic/actions.",
        isPartOf: { "@type": "WebSite", name: "elpic/actions", url: `${SITE_URL}/` },
      },
      {
        "@type": "ItemList",
        name: "elpic/actions guides",
        numberOfItems: GUIDES.length,
        itemListElement: GUIDES.map((g, i) => ({
          "@type": "ListItem",
          position: i + 1,
          url: `${SITE_URL}/guides/${g.slug}/`,
          name: g.title,
        })),
      },
    ],
  };
}

function guidePage(guide) {
  const url = `${SITE_URL}/guides/${guide.slug}/`;
  return shell
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(guide.metaTitle)}</title>`)
    .replace(/(<meta\s+name="description"\s+content=")[\s\S]*?(")/, `$1${esc(guide.description)}$2`)
    .replace(/(<meta\s+property="og:title"\s+content=")[\s\S]*?(")/, `$1${esc(guide.metaTitle)}$2`)
    .replace(
      /(<meta\s+property="og:description"\s+content=")[\s\S]*?(")/,
      `$1${esc(guide.description)}$2`,
    )
    .replace(/(<meta\s+property="og:url"\s+content=")[\s\S]*?(")/, `$1${esc(url)}$2`)
    .replace(/(<meta\s+property="og:type"\s+content=")[\s\S]*?(")/, `$1article$2`)
    .replace(/(<meta\s+name="twitter:title"\s+content=")[\s\S]*?(")/, `$1${esc(guide.metaTitle)}$2`)
    .replace(
      /(<meta\s+name="twitter:description"\s+content=")[\s\S]*?(")/,
      `$1${esc(guide.description)}$2`,
    )
    .replace(/(<link\s+rel="canonical"\s+href=")[\s\S]*?(")/, `$1${esc(url)}$2`)
    .replace("</head>", `${jsonLd(guideJsonLd(guide, url))}</head>`)
    .replace('<div id="root"></div>', `<div id="root">${renderGuide(guide.slug)}</div>`);
}

function guidesIndexPage() {
  const url = `${SITE_URL}/guides/`;
  const title = "GitHub Actions guides — elpic/actions";
  const description =
    "End-to-end GitHub Actions guides: Go CI, Node.js CI, Python CI, and Docker image publishing with reusable elpic/actions composite steps.";
  return shell
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(title)}</title>`)
    .replace(/(<meta\s+name="description"\s+content=")[\s\S]*?(")/, `$1${esc(description)}$2`)
    .replace(/(<meta\s+property="og:title"\s+content=")[\s\S]*?(")/, `$1${esc(title)}$2`)
    .replace(
      /(<meta\s+property="og:description"\s+content=")[\s\S]*?(")/,
      `$1${esc(description)}$2`,
    )
    .replace(/(<meta\s+property="og:url"\s+content=")[\s\S]*?(")/, `$1${esc(url)}$2`)
    .replace(/(<meta\s+property="og:type"\s+content=")[\s\S]*?(")/, `$1website$2`)
    .replace(/(<meta\s+name="twitter:title"\s+content=")[\s\S]*?(")/, `$1${esc(title)}$2`)
    .replace(
      /(<meta\s+name="twitter:description"\s+content=")[\s\S]*?(")/,
      `$1${esc(description)}$2`,
    )
    .replace(/(<link\s+rel="canonical"\s+href=")[\s\S]*?(")/, `$1${esc(url)}$2`)
    .replace("</head>", `${jsonLd(guidesIndexJsonLd())}</head>`)
    .replace('<div id="root"></div>', `<div id="root">${renderGuidesIndex()}</div>`);
}

function siteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        name: "elpic/actions",
        url: `${SITE_URL}/`,
        description:
          "A curated collection of composite GitHub Actions for integration, delivery, and repo utilities.",
        publisher: { "@type": "Organization", name: "elpic", url: "https://github.com/elpic" },
      },
      {
        "@type": "ItemList",
        name: "elpic/actions actions",
        numberOfItems: actions.length,
        itemListElement: actions.map((a, i) => ({
          "@type": "ListItem",
          position: i + 1,
          url: `${SITE_URL}/actions/${a.slug}/`,
          name: a.name,
        })),
      },
    ],
  };
}

function pageFor(action) {
  const title = actionSeoTitle(action);
  const desc = actionSeoDescription(action);
  const url = `${SITE_URL}/actions/${action.slug}/`;

  return shell
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(title)}</title>`)
    .replace(/(<meta\s+name="description"\s+content=")[\s\S]*?(")/, `$1${esc(desc)}$2`)
    .replace(/(<meta\s+property="og:title"\s+content=")[\s\S]*?(")/, `$1${esc(title)}$2`)
    .replace(/(<meta\s+property="og:description"\s+content=")[\s\S]*?(")/, `$1${esc(desc)}$2`)
    .replace(/(<meta\s+property="og:url"\s+content=")[\s\S]*?(")/, `$1${esc(url)}$2`)
    .replace(/(<meta\s+property="og:type"\s+content=")[\s\S]*?(")/, `$1article$2`)
    .replace(/(<meta\s+name="twitter:title"\s+content=")[\s\S]*?(")/, `$1${esc(title)}$2`)
    .replace(/(<meta\s+name="twitter:description"\s+content=")[\s\S]*?(")/, `$1${esc(desc)}$2`)
    .replace(/(<link\s+rel="canonical"\s+href=")[\s\S]*?(")/, `$1${esc(url)}$2`)
    .replace("</head>", `${jsonLd(actionJsonLd(action, url))}</head>`)
    .replace('<div id="root"></div>', `<div id="root">${renderAction(action.slug)}</div>`);
}

for (const action of actions) {
  const dir = join(OUT, "actions", action.slug);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "index.html"), pageFor(action));
}

for (const guide of GUIDES) {
  const dir = join(OUT, "guides", guide.slug);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "index.html"), guidePage(guide));
}
mkdirSync(join(OUT, "guides"), { recursive: true });
writeFileSync(join(OUT, "guides", "index.html"), guidesIndexPage());

// Point the homepage metadata at the deploy domain too.
const homeUrl = `${SITE_URL}/`;
const home = shell
  .replace(/(<meta\s+property="og:url"\s+content=")[\s\S]*?(")/, `$1${esc(homeUrl)}$2`)
  .replace(/(<link\s+rel="canonical"\s+href=")[\s\S]*?(")/, `$1${esc(homeUrl)}$2`)
  .replace("</head>", `${jsonLd(siteJsonLd())}</head>`)
  .replace('<div id="root"></div>', `<div id="root">${renderHome()}</div>`);
writeFileSync(shellPath, home);

const entries = [
  { path: "/", changefreq: "weekly", priority: "1.0" },
  { path: "/guides/", changefreq: "monthly", priority: "0.8" },
  ...GUIDES.map((g) => ({
    path: `/guides/${g.slug}/`,
    changefreq: "monthly",
    priority: "0.8",
  })),
  ...actions.map((a) => ({
    path: `/actions/${a.slug}/`,
    changefreq: "monthly",
    priority: "0.7",
  })),
];
const lastmod = new Date().toISOString().slice(0, 10);
const sitemap =
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  entries
    .map(
      (e) =>
        `  <url>\n    <loc>${SITE_URL}${e.path}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>${e.changefreq}</changefreq>\n    <priority>${e.priority}</priority>\n  </url>`,
    )
    .join("\n") +
  `\n</urlset>\n`;
writeFileSync(join(OUT, "sitemap.xml"), sitemap);

// ── LLM documentation ────────────────────────────────────────────────
const categoryOrder = ["integration", "delivery", "utilities", "github"];
const categoryTitles = {
  integration: "Integration",
  delivery: "Delivery",
  utilities: "Utilities",
  github: "GitHub",
};
const actionsByCat = new Map();
for (const action of actions) {
  if (!actionsByCat.has(action.category)) actionsByCat.set(action.category, []);
  actionsByCat.get(action.category).push(action);
}
for (const list of actionsByCat.values()) {
  list.sort((a, b) => a.name.localeCompare(b.name));
}
const orderedCategories = [
  ...categoryOrder.filter((c) => actionsByCat.has(c)),
  ...[...actionsByCat.keys()].filter((c) => !categoryOrder.includes(c)),
];
const dot = (s) => {
  const t = String(s || "").trim();
  return t.endsWith(".") ? t : `${t}.`;
};

const llms = [
  "# elpic/actions",
  "",
  `> A curated collection of ${actions.length} composite GitHub Actions for integration, delivery, and repository automation. Reference any action in a workflow with a single \`uses:\` line.`,
  "",
  `This is the catalog site for the open-source [elpic/actions](https://github.com/elpic/actions) repository. Every action page lists its inputs and a ready-to-paste workflow snippet. Canonical URL: ${SITE_URL}/`,
  "",
  "## Actions",
  "",
  ...orderedCategories.flatMap((cat) => [
    `### ${categoryTitles[cat] || cat}`,
    "",
    ...actionsByCat
      .get(cat)
      .map((a) => `- [${a.name}](${SITE_URL}/actions/${a.slug}/): ${dot(a.description)}`),
    "",
  ]),
  "## Guides",
  "",
  `- [Guides index](${SITE_URL}/guides/): End-to-end GitHub Actions workflows built from these actions.`,
  ...GUIDES.map((g) => `- [${g.title}](${SITE_URL}/guides/${g.slug}/): ${dot(g.description)}`),
  "",
  "## Resources",
  "",
  "- [GitHub repository](https://github.com/elpic/actions): Source for every action, release tags, and examples.",
  "- [Releases](https://github.com/elpic/actions/releases): Versioned releases.",
  "- [Templates](https://templates.getbp.dev/): Blueprint templates that wire these actions into CI/CD workflows.",
  `- [Full documentation for LLMs](${SITE_URL}/llms-full.txt): Every action's inputs and usage snippet in one Markdown file.`,
  "",
].join("\n");
writeFileSync(join(OUT, "llms.txt"), llms);

const mdEscape = (s) =>
  String(s ?? "")
    .replace(/\|/g, "\\|")
    .replace(/\r?\n/g, " ");
const formatDefault = (v) => {
  if (v === null || v === undefined || v === "") return "—";
  return `\`${String(v).replace(/\`/g, "\\`")}\``;
};

function llmsFullAction(action) {
  const ref = `elpic/actions/${action.path}@v2`;
  const required = action.inputs.filter((i) => i.required).slice(0, 3);
  const usage = [
    "```yaml",
    "jobs:",
    `  ${action.path.split("/").pop()}:`,
    "    runs-on: ubuntu-latest",
    "    steps:",
    `      - uses: ${ref}`,
    ...(required.length
      ? ["        with:", ...required.map((i) => `          ${i.name}: ${i.default ?? "<value>"}`)]
      : []),
    "```",
  ].join("\n");
  const inputRows = action.inputs.length
    ? [
        "| Input | Required | Default | Description |",
        "| --- | --- | --- | --- |",
        ...action.inputs.map(
          (i) =>
            `| \`${mdEscape(i.name)}\` | ${i.required ? "yes" : "no"} | ${formatDefault(i.default)} | ${mdEscape(i.description)} |`,
        ),
      ]
    : ["This action takes no inputs."];
  return [
    `## ${action.name}`,
    "",
    `- **Category:** ${action.category}${action.subcategory ? ` / ${action.subcategory}` : ""}`,
    `- **Reference:** \`${ref}\``,
    `- **Page:** ${SITE_URL}/actions/${action.slug}/`,
    `- **Source:** https://github.com/elpic/actions/tree/main/${action.path}`,
    "",
    `> ${dot(action.description)}`,
    "",
    "### Inputs",
    "",
    ...inputRows,
    "",
    "### Usage",
    "",
    usage,
    "",
  ];
}

const llmsFull = [
  "# elpic/actions — Full Documentation",
  "",
  `> Complete reference for the ${actions.length} composite GitHub Actions in elpic/actions. Each section lists the action reference, inputs, and a minimal workflow snippet.`,
  "",
  `Canonical site: ${SITE_URL}/`,
  `GitHub repository: https://github.com/elpic/actions`,
  "",
  ...orderedCategories.flatMap((cat) => [
    `# ${categoryTitles[cat] || cat}`,
    "",
    ...actionsByCat.get(cat).flatMap((a) => llmsFullAction(a)),
  ]),
].join("\n");
writeFileSync(join(OUT, "llms-full.txt"), llmsFull);

writeFileSync(join(OUT, "404.html"), home);
writeFileSync(join(OUT, ".nojekyll"), "");

console.log(
  `Generated ${actions.length} action pages, ${GUIDES.length} guides, sitemap.xml, llms.txt, llms-full.txt, 404.html and .nojekyll in dist/pages`,
);
