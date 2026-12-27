import { ArrowLeft, ArrowRight, BookOpen, Check, Terminal } from "lucide-react";
import {
  ACTIONS,
  BASE_PATH,
  REPO_URL,
  SITE_URL,
  getAction,
  type ActionDef,
} from "@/lib/actions-data";
import { GUIDES, type GuideDef } from "@/data/guides";

function HomeLink({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <a href={`${BASE_PATH}/`} className={className}>
      {children}
    </a>
  );
}

function GuideLink({
  slug,
  className,
  children,
}: {
  slug?: string;
  className?: string;
  children: React.ReactNode;
}) {
  const href = slug ? `${BASE_PATH}/guides/${slug}/` : `${BASE_PATH}/guides/`;
  return (
    <a href={href} className={className}>
      {children}
    </a>
  );
}

function ActionLinkCard({ action }: { action: ActionDef }) {
  return (
    <a
      href={`${BASE_PATH}/actions/${action.slug}/`}
      className="group flex items-start justify-between gap-3 rounded-xl border border-border bg-card p-4 transition-colors hover:border-primary/40"
    >
      <div className="min-w-0">
        <div className="font-mono text-sm text-foreground">{action.name}</div>
        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{action.description}</p>
      </div>
      <ArrowRight className="mt-0.5 h-4 w-4 flex-none text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
    </a>
  );
}

function SiteHeader({ actionRepoLink = true }: { actionRepoLink?: boolean }) {
  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/70 backdrop-blur-md">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
        <HomeLink className="flex items-center gap-2 font-mono text-sm">
          <span className="grid h-7 w-7 place-items-center rounded-md bg-primary text-primary-foreground">
            <Terminal className="h-4 w-4" strokeWidth={2.5} />
          </span>
          <span className="text-foreground">elpic</span>
          <span className="text-muted-foreground">/</span>
          <span className="text-foreground">actions</span>
        </HomeLink>
        <div className="flex items-center gap-2">
          <GuideLink className="hidden items-center gap-1.5 rounded-md px-3 py-2 text-sm text-muted-foreground transition-colors hover:text-foreground sm:inline-flex">
            <BookOpen className="h-4 w-4" /> Guides
          </GuideLink>
          {actionRepoLink ? (
            <a
              href={REPO_URL}
              target="_blank"
              rel="noreferrer"
              aria-label="View elpic/actions on GitHub"
              className="inline-flex items-center gap-2 rounded-md border border-border bg-card px-3 py-2 text-sm font-medium transition-colors hover:bg-secondary"
            >
              <span className="hidden sm:inline">View on GitHub</span>
              <span className="sm:hidden">GitHub</span>
            </a>
          ) : null}
        </div>
      </div>
    </header>
  );
}

function SiteFooter() {
  return (
    <footer className="border-t border-border/60">
      <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-3 px-6 py-8 text-sm text-muted-foreground sm:flex-row">
        <p className="font-mono">elpic/actions · MIT licensed</p>
        <div className="flex flex-wrap items-center justify-center gap-5">
          <GuideLink className="transition-colors hover:text-foreground">Guides</GuideLink>
          <a
            href="https://templates.getbp.dev/"
            className="transition-colors hover:text-foreground"
          >
            Templates
          </a>
          <a href="https://getbp.dev/" className="transition-colors hover:text-foreground">
            Blueprint
          </a>
          <a
            href={REPO_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 transition-colors hover:text-foreground"
          >
            github.com/elpic/actions <ArrowRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </footer>
  );
}

function CodeBlock({ label, content }: { label?: string; content: string }) {
  return (
    <div className="mt-4 overflow-hidden rounded-xl border border-border bg-card shadow-2xl shadow-black/40">
      <div className="flex items-center gap-2 border-b border-border bg-secondary/60 px-4 py-2.5">
        <span className="h-3 w-3 rounded-full bg-destructive/70" />
        <span className="h-3 w-3 rounded-full bg-chart-3/70" />
        <span className="h-3 w-3 rounded-full bg-primary/70" />
        {label ? (
          <span className="ml-3 font-mono text-xs text-muted-foreground">{label}</span>
        ) : null}
      </div>
      <pre className="overflow-x-auto px-5 py-4 font-mono text-[13px] leading-relaxed">
        <code>{content}</code>
      </pre>
    </div>
  );
}

export function GuidesIndex() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <main className="mx-auto max-w-4xl px-6 py-14">
        <HomeLink className="inline-flex items-center gap-1.5 font-mono text-xs text-muted-foreground transition-colors hover:text-foreground">
          <ArrowLeft className="h-3.5 w-3.5" /> Home
        </HomeLink>

        <div className="mt-6 flex flex-wrap items-center gap-2 font-mono text-xs">
          <span className="rounded-full border border-border bg-secondary/60 px-2.5 py-1 text-muted-foreground">
            guides
          </span>
        </div>

        <h1 className="mt-4 text-balance text-4xl font-semibold tracking-tight sm:text-5xl">
          GitHub Actions guides for real pipelines
        </h1>
        <p className="mt-3 max-w-2xl text-pretty text-lg text-muted-foreground">
          End-to-end walkthroughs that wire elpic/actions composite steps into working GitHub
          Actions workflows — CI for Go and Python, plus Docker image publishing.
        </p>

        <div className="mt-10 grid gap-4">
          {GUIDES.map((guide) => (
            <GuideLink
              key={guide.slug}
              slug={guide.slug}
              className="group rounded-xl border border-border bg-card p-6 transition-colors hover:border-primary/40"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-xl font-semibold tracking-tight text-foreground">
                    {guide.title}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {guide.intro}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2 font-mono text-xs text-muted-foreground">
                    {guide.actionSlugs.slice(0, 4).map((slug) => (
                      <span
                        key={slug}
                        className="rounded border border-border bg-secondary/60 px-2 py-0.5"
                      >
                        {getAction(slug)?.name ?? slug}
                      </span>
                    ))}
                  </div>
                </div>
                <ArrowRight className="mt-1 h-5 w-5 flex-none text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
              </div>
            </GuideLink>
          ))}
        </div>

        <div className="mt-12 rounded-xl border border-border bg-card p-6">
          <h2 className="text-lg font-semibold">Build the workflow from a Blueprint template</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            The same CI pipelines are available as Blueprint templates on{" "}
            <a
              href="https://templates.getbp.dev/"
              className="text-primary underline underline-offset-2 hover:no-underline"
            >
              templates.getbp.dev
            </a>
            . Render them with <span className="font-mono text-foreground">blueprint render</span>{" "}
            and keep them in sync with{" "}
            <span className="font-mono text-foreground">blueprint check</span>.
          </p>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

export function GuidePage({ guide }: { guide: GuideDef }) {
  const actions = guide.actionSlugs
    .map((slug) => getAction(slug))
    .filter((a): a is ActionDef => Boolean(a));
  const related = (guide.relatedGuides ?? [])
    .map((slug) => GUIDES.find((g) => g.slug === slug))
    .filter((g): g is GuideDef => Boolean(g));

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />

      <main className="mx-auto max-w-3xl px-6 py-14">
        <GuideLink className="inline-flex items-center gap-1.5 font-mono text-xs text-muted-foreground transition-colors hover:text-foreground">
          <ArrowLeft className="h-3.5 w-3.5" /> All guides
        </GuideLink>

        <div className="mt-6 flex flex-wrap items-center gap-2 font-mono text-xs">
          <span className="rounded-full border border-border bg-secondary/60 px-2.5 py-1 text-muted-foreground">
            guide
          </span>
          <span className="rounded-full border border-border bg-card px-2.5 py-1 text-foreground/90">
            GitHub Actions
          </span>
        </div>

        <h1 className="mt-4 text-balance text-4xl font-semibold tracking-tight sm:text-5xl">
          {guide.title}
        </h1>
        <p className="mt-4 text-pretty text-lg text-muted-foreground">{guide.intro}</p>
        <p className="mt-3 font-mono text-xs text-muted-foreground">
          Updated {guide.updated} · elpic/actions
        </p>

        {guide.sections.map((section) => (
          <section key={section.heading} className="mt-12">
            <h2 className="text-2xl font-semibold tracking-tight">{section.heading}</h2>
            {section.paragraphs?.map((p) => (
              <p key={p} className="mt-4 leading-relaxed text-foreground/85">
                {p}
              </p>
            ))}
            {section.bullets ? (
              <ul className="mt-4 space-y-2.5">
                {section.bullets.map((line) => (
                  <li key={line} className="flex items-start gap-3 text-sm text-foreground/85">
                    <Check className="mt-0.5 h-4 w-4 flex-none text-primary" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            ) : null}
            {section.code ? (
              <CodeBlock label={section.code.label} content={section.code.content} />
            ) : null}
            {section.after?.map((p) => (
              <p key={p} className="mt-4 leading-relaxed text-foreground/85">
                {p}
              </p>
            ))}
          </section>
        ))}

        {actions.length > 0 ? (
          <section className="mt-12">
            <h2 className="text-sm font-mono uppercase tracking-widest text-primary">
              / actions used in this guide
            </h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {actions.map((action) => (
                <ActionLinkCard key={action.slug} action={action} />
              ))}
            </div>
          </section>
        ) : null}

        {guide.resources && guide.resources.length > 0 ? (
          <section className="mt-12">
            <h2 className="text-sm font-mono uppercase tracking-widest text-primary">
              / related resources
            </h2>
            <div className="mt-4 grid gap-3">
              {guide.resources.map((r) => (
                <a
                  key={r.href}
                  href={r.href}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex items-start justify-between gap-3 rounded-xl border border-border bg-card p-4 transition-colors hover:border-primary/40"
                >
                  <div>
                    <div className="text-sm font-medium text-foreground">{r.label}</div>
                    {r.note ? (
                      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{r.note}</p>
                    ) : null}
                  </div>
                  <ArrowRight className="mt-0.5 h-4 w-4 flex-none text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
                </a>
              ))}
            </div>
          </section>
        ) : null}

        <section className="mt-12">
          <h2 className="text-2xl font-semibold tracking-tight">FAQ</h2>
          <div className="mt-5 space-y-5">
            {guide.faq.map((item) => (
              <div key={item.q} className="rounded-xl border border-border bg-card p-5">
                <h3 className="font-medium text-foreground">{item.q}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.a}</p>
              </div>
            ))}
          </div>
        </section>

        {related.length > 0 ? (
          <section className="mt-12">
            <h2 className="text-sm font-mono uppercase tracking-widest text-primary">
              / keep reading
            </h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {related.map((g) => (
                <GuideLink
                  key={g.slug}
                  slug={g.slug}
                  className="group rounded-xl border border-border bg-card p-4 transition-colors hover:border-primary/40"
                >
                  <div className="text-sm font-medium text-foreground">{g.title}</div>
                  <p className="mt-1 text-xs text-muted-foreground">{g.description}</p>
                </GuideLink>
              ))}
            </div>
          </section>
        ) : null}

        <div className="mt-14 rounded-xl border border-border bg-card p-6">
          <div className="font-mono text-xs uppercase tracking-widest text-primary">
            / elpic/templates
          </div>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Pair these actions with Blueprint templates for Dockerfiles and CI workflows. One{" "}
            <span className="font-mono text-foreground">setup.bp</span>, rendered files, and drift
            checks on every PR.
          </p>
          <a
            href="https://templates.getbp.dev/"
            className="mt-4 inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-all hover:glow-primary"
          >
            Visit elpic/templates <ArrowRight className="h-4 w-4" />
          </a>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}

export { ACTIONS, SITE_URL };
