import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { ActionDetail } from "@/components/ActionDetail";
import { SITE_URL, getAction, type ActionDef } from "@/lib/actions-data";
import { actionSeoDescription, actionSeoTitle } from "@/lib/actions-seo";

export const Route = createFileRoute("/actions/$slug")({
  loader: ({ params }) => {
    const action = getAction(params.slug);
    if (!action) throw notFound();
    return { action };
  },
  head: ({ loaderData }) => {
    const a = loaderData?.action;
    if (!a) return {};
    const title = actionSeoTitle(a);
    const desc = actionSeoDescription(a);
    const url = `${SITE_URL}/actions/${a.slug}`;
    return {
      meta: [
        { title },
        { name: "description", content: desc },
        { property: "og:title", content: title },
        { property: "og:description", content: desc },
        { property: "og:url", content: url },
        { property: "og:type", content: "article" },
        { name: "twitter:title", content: title },
        { name: "twitter:description", content: desc },
      ],
      links: [{ rel: "canonical", href: url }],
    };
  },
  notFoundComponent: () => (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="text-center">
        <h1 className="text-4xl font-semibold">Action not found</h1>
        <p className="mt-2 text-muted-foreground">That action doesn't exist.</p>
        <Link to="/" className="mt-6 inline-flex items-center gap-2 text-primary hover:underline">
          <ArrowLeft className="h-4 w-4" /> Back home
        </Link>
      </div>
    </div>
  ),
  component: ActionPage,
});

function ActionPage() {
  const { action } = Route.useLoaderData() as { action: ActionDef };
  return <ActionDetail action={action} />;
}
