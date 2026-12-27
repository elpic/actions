import type { ActionDef } from "@/lib/actions-data";

export interface FaqItem {
  q: string;
  a: string;
}

/**
 * Shared FAQ copy for action pages. Rendered both as visible content and as
 * FAQPage structured data so the two never drift apart.
 */
export function actionFaq(action: ActionDef): FaqItem[] {
  const ref = `elpic/actions/${action.path}@v2`;
  const required = action.inputs.filter((i) => i.required).map((i) => i.name);

  return [
    {
      q: `What does ${action.name} do?`,
      a: action.description
        ? `${action.description}. Reference it as ${ref}.`
        : `Reference ${ref} in a workflow step.`,
    },
    {
      q: "Do I need actions/checkout before this action?",
      a: "No. Each elpic/actions composite action checks out the repository and sets up its required tooling internally, so there is no checkout step to add.",
    },
    {
      q: `How do I pin ${action.name} to a specific version?`,
      a: `Use @v2 to follow the latest 2.x release, @v2.x for the latest patch in a minor line, or an immutable tag such as @v2.x.y. The Update Major Tag utility moves floating tags after a release.`,
    },
    {
      q: "Which inputs are required?",
      a:
        required.length > 0
          ? `${required.join(", ")} ${required.length === 1 ? "is required" : "are required"}. Every other input is optional and has a default.`
          : "None. Every input is optional and has a default value.",
    },
  ];
}
