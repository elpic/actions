import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";

import { Landing } from "./routes/index";
import { ActionDetail } from "./components/ActionDetail";
import { GuidePage, GuidesIndex } from "./components/GuidePage";
import { getAction } from "./lib/actions-data";
import { getGuide } from "./data/guides";
import "./styles.css";

window.__ELPIC_STATIC_PAGES__ = true;

/**
 * Static GitHub Pages entry. There is no router here: the deploy writes one
 * HTML file per URL, and we pick the view from the current pathname.
 * Published under /actions/, so an action page looks like
 * /actions/actions/<slug>/.
 */
function pickView() {
  const pathname = window.location.pathname;
  const guideMatch = pathname.match(/\/guides\/([^/]+)\/?$/);
  if (guideMatch) {
    const guide = getGuide(guideMatch[1]);
    if (guide) return <GuidePage guide={guide} />;
  }
  if (/\/guides\/?$/.test(pathname)) {
    return <GuidesIndex />;
  }
  const match = pathname.match(/\/actions\/([^/]+)\/?$/);
  const slug = match?.[1];
  const action = slug ? getAction(slug) : undefined;
  return action ? <ActionDetail action={action} /> : <Landing />;
}

const container = document.getElementById("root")!;
const app = <StrictMode>{pickView()}</StrictMode>;
if (container.hasChildNodes()) {
  hydrateRoot(container, app);
} else {
  createRoot(container).render(app);
}
