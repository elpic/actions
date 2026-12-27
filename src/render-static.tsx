import { StrictMode } from "react";
import { renderToString } from "react-dom/server";

import { Landing } from "./routes/index";
import { ActionDetail } from "./components/ActionDetail";
import { getAction } from "./lib/actions-data";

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
