// Cloudflare Pages Function: proxies everything under /api/* to the backend.
// Exists because Cloudflare's declarative `_redirects` 200-status proxy rule
// didn't take effect on this project (likely the newer unified Workers+assets
// pipeline handling `_redirects` differently than classic Pages) — this
// achieves the same goal explicitly instead: the browser only ever talks to
// one origin (this Pages domain), so the refresh-token cookie stays a normal
// same-site cookie rather than needing SameSite=None, which iOS Safari
// treats unreliably for cross-site cookies.
// Points at the self-hosted backend: the Mac, exposed via Tailscale Funnel
// (see DEPLOY-MAC.md). Deploys are manual there: git pull + docker compose up.
// Must be a hostname, not a raw IP — Cloudflare's fetch() rejects direct-IP
// origins with "error code: 1003".
const BACKEND_ORIGIN = "https://murshis-macbook-air.tail304f77.ts.net";

export async function onRequest(context) {
  const url = new URL(context.request.url);
  const targetUrl = BACKEND_ORIGIN + url.pathname + url.search;
  const proxied = new Request(targetUrl, context.request);
  return fetch(proxied);
}
