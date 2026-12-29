import type { ActionDef } from "@/lib/actions-data";

/** SEO title kept within the 30-60 character range for every action. */
export function actionSeoTitle(action: ActionDef): string {
  return `${action.name} GitHub Action | elpic/actions`;
}

/**
 * Unique 70-160 character description for meta/OG/structured data. The action
 * name is part of the prefix so duplicate upstream descriptions stay unique.
 */
export function actionSeoDescription(action: ActionDef): string {
  const prefix = `${action.name} from elpic/actions: `;
  let desc = String(action.description || "")
    .replace(/\s+/g, " ")
    .trim();
  desc = desc.replace(/[\s.]+$/, "");
  let out = `${prefix}${desc}`;

  if (out.length > 160) {
    const max = 160 - prefix.length - 1;
    let cut = desc.slice(0, Math.max(max, 40));
    const lastSpace = cut.lastIndexOf(" ");
    if (lastSpace > 25) cut = cut.slice(0, lastSpace);
    cut = cut.replace(/[\s,;:.—-]+$/, "");
    out = `${prefix}${cut}…`;
  }

  if (out.length < 70) {
    const suffix = ` — reusable composite action for ${action.category} workflows.`;
    if (out.length + suffix.length <= 160) out += suffix;
  }

  return out;
}

/** Short category-specific sentence for the visible overview section. */
export function actionCategoryIntent(action: ActionDef): string {
  switch (action.category) {
    case "integration":
      return "Use it in pull-request jobs to keep checks fast and consistent across languages.";
    case "delivery":
      return "Use it in release or main-branch workflows after tests pass to publish artifacts and packages.";
    case "github":
      return "Use it in pull-request or branch workflows that need GitHub-specific automation.";
    case "utilities":
      return "Use it as a supporting step before or after the main job in your workflow.";
    default:
      return "Use it as a reusable workflow step in your GitHub Actions pipeline.";
  }
}
