import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Github, Terminal, Check, Minus } from "lucide-react";
import {
  ACTIONS,
  BASE_PATH,
  REPO_URL,
  actionRepoUrl,
  type ActionDef,
  type ActionInput,
} from "@/lib/actions-data";
import { actionFaq } from "@/lib/action-faq";
import { actionCategoryIntent } from "@/lib/actions-seo";

/** True when rendered by the static GitHub Pages bundle (no router present). */
function isStatic() {
  return typeof window !== "undefined" && window.__ELPIC_STATIC_PAGES__ === true;
}

function HomeLink({ className, children }: { className?: string; children: React.ReactNode }) {
  if (isStatic()) {
    return (
      <a href={`${BASE_PATH}/`} className={className}>
        {children}
      </a>
    );
  }
  return (
    <Link to="/" className={className}>
      {children}
    </Link>
  );
}

function SlugLink({
  slug,
  className,
  children,
}: {
  slug: string;
  className?: string;
  children: React.ReactNode;
}) {
  if (isStatic()) {
    return (
      <a href={`${BASE_PATH}/actions/${slug}/`} className={className}>
        {children}
      </a>
    );
  }
  return (
    <Link to="/actions/$slug" params={{ slug }} className={className}>
      {children}
    </Link>
  );
}

function neighbors(slug: string): { prev?: ActionDef; next?: ActionDef } {
  const i = ACTIONS.findIndex((a) => a.slug === slug);
  return { prev: ACTIONS[i - 1], next: ACTIONS[i + 1] };
}

export function ActionDetail({ action }: { action: ActionDef }) {
  const { prev, next } = neighbors(action.slug);
  const ref = `elpic/actions/${action.path}@v2`;
  const faq = actionFaq(action);

  const exampleInputs = action.inputs.filter((i: ActionInput) => i.required).slice(0, 3);
  const usageYaml = [
    "jobs:",
    `  ${action.path.split("/").pop()}:`,
    "    runs-on: ubuntu-latest",
    "    steps:",
    `      - uses: ${ref}`,
    ...(exampleInputs.length
      ? [
          "        with:",
          ...exampleInputs.map(
            (i: ActionInput) => `          ${i.name}: ${i.default ?? "<value>"}`,
          ),
        ]
      : []),
  ].join("\n");

  return (
    <div className="min-h-screen bg-background text-foreground">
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
          <a
            href={actionRepoUrl(action)}
            target="_blank"
            rel="noreferrer"
            aria-label="View source on GitHub"
            className="inline-flex items-center gap-2 rounded-md border border-border bg-card px-3 py-2 text-sm font-medium transition-colors hover:bg-secondary"
          >
            <Github className="h-4 w-4" />
            <span className="hidden sm:inline">View source</span>
          </a>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-6 py-14">
        <HomeLink className="inline-flex items-center gap-1.5 font-mono text-xs text-muted-foreground transition-colors hover:text-foreground">
          <ArrowLeft className="h-3.5 w-3.5" /> All actions
        </HomeLink>

        <div className="mt-6 flex flex-wrap items-center gap-2 font-mono text-xs">
          <span className="rounded-full border border-border bg-secondary/60 px-2.5 py-1 text-muted-foreground">
            {action.category}
            {action.subcategory ? ` / ${action.subcategory}` : ""}
          </span>
          <span className="rounded-full border border-border bg-card px-2.5 py-1 text-foreground/90">
            v2
          </span>
        </div>

        <h1 className="mt-4 text-balance text-4xl font-semibold tracking-tight sm:text-5xl">
          {action.name}
        </h1>
        <p className="mt-3 text-pretty text-lg text-muted-foreground">{action.description}</p>

        <div className="mt-4 flex items-center gap-2 font-mono text-sm text-muted-foreground">
          <span className="rounded bg-secondary px-2 py-1 text-foreground">{ref}</span>
        </div>

        {/* Overview */}
        <section className="mt-10">
          <h2 className="text-sm font-mono uppercase tracking-widest text-primary">/ overview</h2>
          <p className="mt-3 leading-relaxed text-foreground/85">
            {action.name} is a composite GitHub Action in the {action.category}
            {action.subcategory ? ` / ${action.subcategory}` : ""} category. Reference it once with{" "}
            <span className="font-mono text-sm text-foreground">{ref}</span>; the action checks out
            the repository, prepares its own tooling, and runs the steps bundled in{" "}
            <span className="font-mono text-sm text-foreground">{action.path}</span>.
          </p>
          <p className="mt-3 leading-relaxed text-foreground/85">
            {actionCategoryIntent(action)}{" "}
            {action.inputs.length
              ? `It accepts ${action.inputs.length} input${action.inputs.length === 1 ? "" : "s"} (${action.inputs
                  .slice(0, 4)
                  .map((i) => i.name)
                  .join(
                    ", ",
                  )}${action.inputs.length > 4 ? ", …" : ""}); optional inputs use the defaults listed below.`
              : "It takes no inputs, so one uses line is enough."}
          </p>
        </section>

        {/* Usage */}
        <section className="mt-10">
          <h2 className="text-sm font-mono uppercase tracking-widest text-primary">/ usage</h2>
          <div className="mt-3 overflow-hidden rounded-xl border border-border bg-card shadow-2xl shadow-black/40">
            <div className="flex items-center gap-2 border-b border-border bg-secondary/60 px-4 py-2.5">
              <span className="h-3 w-3 rounded-full bg-destructive/70" />
              <span className="h-3 w-3 rounded-full bg-chart-3/70" />
              <span className="h-3 w-3 rounded-full bg-primary/70" />
              <span className="ml-3 font-mono text-xs text-muted-foreground">
                .github/workflows/{action.category}.yml
              </span>
            </div>
            <pre className="overflow-x-auto px-5 py-4 font-mono text-[13px] leading-relaxed">
              <code>{usageYaml}</code>
            </pre>
          </div>
        </section>

        {/* Inputs */}
        <section className="mt-12">
          <h2 className="text-sm font-mono uppercase tracking-widest text-primary">/ inputs</h2>
          {action.inputs.length === 0 ? (
            <p className="mt-3 text-sm text-muted-foreground">This action takes no inputs.</p>
          ) : (
            <div className="mt-3 overflow-hidden rounded-xl border border-border bg-card">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border bg-secondary/40 font-mono text-xs uppercase tracking-wider text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3">Name</th>
                    <th className="px-4 py-3">Required</th>
                    <th className="px-4 py-3">Default</th>
                  </tr>
                </thead>
                <tbody>
                  {action.inputs.map((input: ActionInput) => (
                    <tr
                      key={input.name}
                      className="border-b border-border/60 last:border-0 align-top"
                    >
                      <td className="px-4 py-3">
                        <div className="font-mono text-foreground">{input.name}</div>
                        <div className="mt-1 text-xs text-muted-foreground">
                          {input.description}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        {input.required ? (
                          <span className="inline-flex items-center gap-1 rounded-md bg-primary/10 px-2 py-0.5 text-xs text-primary">
                            <Check className="h-3 w-3" /> yes
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                            <Minus className="h-3 w-3" /> no
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
                        {input.default === null || input.default === undefined ? (
                          <span className="opacity-50">-</span>
                        ) : (
                          String(input.default)
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* FAQ */}
        <section className="mt-12">
          <h2 className="text-sm font-mono uppercase tracking-widest text-primary">/ faq</h2>
          <div className="mt-3 space-y-3">
            {faq.map((item) => (
              <div key={item.q} className="rounded-xl border border-border bg-card p-5">
                <h3 className="text-sm font-medium text-foreground">{item.q}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{item.a}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Links */}
        <section className="mt-12 grid gap-3 sm:grid-cols-2">
          <a
            href={actionRepoUrl(action)}
            target="_blank"
            rel="noreferrer"
            className="group rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary/40"
          >
            <div className="flex items-center gap-2 text-sm font-medium">
              <Github className="h-4 w-4" /> Source on GitHub
            </div>
            <p className="mt-1 text-xs text-muted-foreground">View action.yml and full README.</p>
          </a>
          <a
            href={`${REPO_URL}/releases`}
            target="_blank"
            rel="noreferrer"
            className="group rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary/40"
          >
            <div className="flex items-center gap-2 text-sm font-medium">
              Releases{" "}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              Check the changelog and pin to a specific version.
            </p>
          </a>
        </section>

        {/* Prev / Next */}
        <nav className="mt-14 flex items-stretch justify-between gap-4 border-t border-border/60 pt-6">
          {prev ? (
            <SlugLink
              slug={prev.slug}
              className="group flex-1 rounded-lg border border-border bg-card p-4 transition-colors hover:border-primary/40"
            >
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <ArrowLeft className="h-3 w-3" /> Previous
              </div>
              <div className="mt-1 font-mono text-sm">{prev.name}</div>
            </SlugLink>
          ) : (
            <span />
          )}
          {next ? (
            <SlugLink
              slug={next.slug}
              className="group flex-1 rounded-lg border border-border bg-card p-4 text-right transition-colors hover:border-primary/40"
            >
              <div className="flex items-center justify-end gap-1 text-xs text-muted-foreground">
                Next <ArrowRight className="h-3 w-3" />
              </div>
              <div className="mt-1 font-mono text-sm">{next.name}</div>
            </SlugLink>
          ) : (
            <span />
          )}
        </nav>
      </main>

      <footer className="border-t border-border/60">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-3 px-6 py-8 text-sm text-muted-foreground sm:flex-row">
          <p className="font-mono">elpic/actions · MIT licensed</p>
          <a
            href={REPO_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 transition-colors hover:text-foreground"
          >
            github.com/elpic/actions <ArrowRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </footer>
    </div>
  );
}

export default ActionDetail;
