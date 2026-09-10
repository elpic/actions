import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { Landing } from "./routes/index";
import { ActionDetail } from "./components/ActionDetail";
import { getAction } from "./lib/actions-data";
import "./styles.css";

window.__ELPIC_STATIC_PAGES__ = true;

/**
 * Static GitHub Pages entry. There is no router here: the deploy writes one
 * HTML file per URL, and we pick the view from the current pathname.
 * Published under /actions/, so an action page looks like
 * /actions/actions/<slug>/.
 */
function pickView() {
  const match = window.location.pathname.match(/\/actions\/([^/]+)\/?$/);
  const slug = match?.[1];
  const action = slug ? getAction(slug) : undefined;
  return action ? <ActionDetail action={action} /> : <Landing />;
}

createRoot(document.getElementById("root")!).render(<StrictMode>{pickView()}</StrictMode>);
