# Cloudflare Workers deployment

The Worker name is `macfolio`. Keep `name` and the
`WORKER_SELF_REFERENCE` service in `wrangler.jsonc` identical.
The previous automatic migration used the npm package name (`joyos`) for
the service, causing Cloudflare error 10143.

Cloudflare Git build settings:

- Root directory: the directory containing this package.json.
- Build command: `npm run build`.
- Deploy command: `npx wrangler deploy`.

These existing dashboard commands work with the committed configuration:
Wrangler's custom build runs the OpenNext adapter before uploading.
Alternatively, leave the dashboard build command empty and use
`npm run deploy` as its deploy command to avoid building Next.js twice.

Use `npm ci` to install the pinned adapter and Wrangler versions.
For a local Workers preview use `npm run preview:cloudflare`.

Configure GROQ_API_KEY and RESEND_API_KEY as Worker runtime secrets.
Set OWNER_EMAIL, CONTACT_FROM, GROQ_MODEL, and GROQ_FALLBACK_MODEL as needed.
Local .env files are not uploaded by Git; keep credentials out of this config.

This app does not configure an R2 incremental cache. If ISR or on-demand
revalidation is added, configure its cache bindings explicitly.
