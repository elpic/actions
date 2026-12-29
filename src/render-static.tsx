import { StrictMode } from "react";
import { renderToString } from "react-dom/server";

import { Landing } from "./routes/index";
import { ActionDetail } from "./components/ActionDetail";
import { GuidePage, GuidesIndex } from "./components/GuidePage";
import { getAction } from "./lib/actions-data";
import { getGuide } from "./data/guides";

function enableStaticMode() {
  // Match the flag pages-entry.tsx sets in the browser so shared components
  // render plain anchors instead of router links during prerendering.
  (globalThis as unknown as { window: { __ELPIC_STATIC_PAGES__: boolean } }).window = {
    __ELPIC_STATIC_PAGES__: true,
  };
}

export function renderHome(): string {
  enableStaticMode();
  return renderToString(
    <StrictMode>
      <Landing />
    </StrictMode>,
  );
}

export function renderAction(slug: string): string {
  enableStaticMode();
  const action = getAction(slug);
  if (!action) throw new Error(`Unknown action slug: ${slug}`);
  return renderToString(
    <StrictMode>
      <ActionDetail action={action} />
    </StrictMode>,
  );
}

export function renderGuidesIndex(): string {
  enableStaticMode();
  return renderToString(
    <StrictMode>
      <GuidesIndex />
    </StrictMode>,
  );
}

export function renderGuide(slug: string): string {
  enableStaticMode();
  const guide = getGuide(slug);
  if (!guide) throw new Error(`Unknown guide slug: ${slug}`);
  return renderToString(
    <StrictMode>
      <GuidePage guide={guide} />
    </StrictMode>,
  );
}

export { GUIDES } from "./data/guides";
export { actionFaq } from "./lib/action-faq";

export { actionSeoTitle, actionSeoDescription } from "./lib/actions-seo";
