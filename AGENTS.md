<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->
- Build uses a plain vite.config.ts (tanstackStart + nitro cloudflare-module to dist/, React, Tailwind, tsconfig paths) without @lovable.dev/vite-tanstack-config, so the project builds outside Lovable.
- The /risway product landing uses its own shell and scoped theme; demo requests are handed to the existing company WhatsApp without claiming database submission or live product availability.

- Team portraits and the wordmark use the shared team-images module and bundled WebP assets (the asset-serving URLs return 404 on the local preview server) so responsive variants stay consistent without bundling obsolete originals.

- SEO route rules share a browser-safe service inventory for indexing and sitemap inclusion, preventing unavailable services from becoming discoverable URLs.
- WordPress article listing reads one REST page with total-page headers; sitemap reads every page strictly and uses only each post’s modification timestamp, so failed reads never publish partial XML.
- Route boundaries are shared with the root to keep resource 404s visually identical to unmatched-site 404s.
- Per-page H1, title and description live in `src/lib/page-seo.ts` (heads wrap `withPageSeo`, H1s use `PageH1Text`); per-page hero images live in `src/lib/page-heroes.ts` — one central map keeps 54 pages unique and editable in one place.
- Direct GA4 bootstraps in the TanStack root head (there is no index.html); explicit analytics consent gates loading/events, while Enhanced Measurement owns page views to avoid double counting. WhatsApp handoffs are clicks, never confirmed leads.

- Payment RPCs live in payments.functions.ts, privileged helpers in payments.server.ts, and the external Midtrans webhook in /api/public/midtrans-webhook; this preserves Cloud privacy and webhook reachability on TanStack Start.
- Payment prices and availability come from the private services table; browser callbacks never mark orders paid, and apply_midtrans_status locks each order to prevent concurrent status regression.
- Midtrans client configuration comes from MIDTRANS_CLIENT_KEY through the checkout DTO (publishable provider key only), not a VITE-prefixed secret; both keys and mode therefore switch together at runtime.
- Webhook diagnostics use a signed zero-amount reserved Sandbox message on the same endpoint, never read or mutate orders, and are disabled in Production; diagnostic delivery is not proof of provider payment notification.
- Pending order status reads reconcile directly with Midtrans when webhooks are delayed, matching order ID and amount before the locking RPC; provider errors never infer success.
- Payment/quote emails go through the Resend connector in notify.server.ts; orders.paid_email_sent_at is claimed atomically before sending so paid emails go out once, and email failures never change the webhook response.
- /admin/pesanan sits under _authenticated (client-only gate); admin server functions authorize by the verified JWT email before creating the admin client.

- Both verified Midtrans status writers use a shared finalizer that awaits the paid-only email claim; this prevents status-check-first payments from missing email without changing verification or status precedence.
- Tarif reads payment mode from the server and checkout uses its server DTO; both reuse booking-whatsapp for non-production handoffs so mode and messages stay consistent without exposing secrets.
- Consultation scheduling requests live in consultation-rules.ts / consultation.server.ts / consultation.functions.ts and the service-role-only consultation_requests table; the form collects contact and preference fields only, never complaints, to stay within health-ad data rules.
- Google Ads conversion tracking lives in `src/lib/google-ads.ts`, gated by its own advertising consent key in the shared privacy panel (separate from Analytics); ad personalization is always denied and only a data-free conversion fires after the server saves a consultation request, because psychology services are a sensitive health ad category.
