# Cloudflare Workers deployment

The Worker name is `macfolio`. Keep `name` and the
`WORKER_SELF_REFERENCE` service in `wrangler.jsonc` identical.
The previous automatic migration used the npm package name (`joyos`) for
the service, causing Cloudflare error 10143.

Cloudflare Git build settings:

- Root directory: the directory containing this package.json.
- Build command: `npm run build:cloudflare`.
- Deploy command: `npm run deploy:cloudflare`.

Update both commands in the Cloudflare dashboard before retrying.
`npm run build` produces only Next.js output; it does not compile the
OpenNext configuration or create the Worker bundle.
Wrangler detects OpenNext and delegates deployment before its custom build
hook, so that hook cannot prepare the missing files.

For a single-command local deployment, use `npm run deploy`. It builds
the OpenNext bundle first and deploys only after that build succeeds.
Keep the normal `build` script as `next build --webpack`: OpenNext invokes
it internally, so changing it to invoke OpenNext would cause recursion.

Use `npm ci` to install the pinned adapter and Wrangler versions.
For a local Workers preview use `npm run preview:cloudflare`.

Configure GROQ_API_KEY and RESEND_API_KEY as Worker runtime secrets.
Set OWNER_EMAIL, CONTACT_FROM, GROQ_MODEL, and GROQ_FALLBACK_MODEL as needed.
Local .env files are not uploaded by Git; keep credentials out of this config.

This app does not configure an R2 incremental cache. If ISR or on-demand
revalidation is added, configure its cache bindings explicitly.
