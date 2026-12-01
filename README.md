# JoyOS

Joy Sengupta’s portfolio desktop, built with the Next.js App Router, React, TypeScript, Tailwind CSS, Framer Motion and Three.js.

## Run locally

Install Node.js 22.13 or newer, then open this folder in a terminal.

```sh
npm ci
npm run dev
```

Open http://localhost:3000. Choose **Sign In** or press Enter. For a production build:

```sh
npm run build
npm start
```

## Desktop

Use the dock to open, restore or switch apps. Drag a window by its title bar. Its traffic-light buttons close, minimize or maximize it. A maximized window fits between the menu bar and Dock. Press Escape or use the green button to restore it. Open Spotlight with Ctrl+Space or Command+Space. Ctrl+K and Command+K also work. Settings saves the appearance locally. The reference lock screen is adapted for a public portfolio and needs no password.

## Data and services

Finder and Messages share a bundled snapshot of every public repository listed by GitHub for 0xJoy07 when the snapshot was refreshed. Project pages include the complete published README when available. To update the snapshot run `npm run projects:sync`, then rebuild. The script paginates the public API and replaces the snapshot only after a successful download. An optional server-side `GITHUB_TOKEN` raises the API rate limit.

Messages supports multiple local conversations, follow-up questions and GitHub sources. Without credentials it searches project notes locally on the server. Set `GROQ_API_KEY` to enable model-generated responses. Optional model overrides are `GROQ_MODEL` and `GROQ_FALLBACK_MODEL`.

Mail uses `RESEND_API_KEY`, `OWNER_EMAIL` and optionally `CONTACT_FROM` (a verified sender). Set these server-side in `.env.local` or your hosting dashboard. Mail shows the recipient’s name, keeps the composer available after a failed delivery, and offers LinkedIn as an alternative.

The offline fallback needs one successful visit to install its service worker. Test using a production build on localhost or HTTPS. The animated illustration and its styles are cached on the device. Direct routes include `/offline`, `/recruiter` and `/projects/rice-lens`.

## Credits

Lock-screen interaction adapted from [Akash Sharma’s macOS Portfolio](https://github.com/aakashsharma003/macOS-Portfolio/blob/HEAD/src/pages/Login.tsx). Dock artwork and wallpapers are sourced from its public assets. The reference code license is included in REFERENCE-LICENSE.md. Apple product names and artwork belong to their respective owners.

The supplied offline illustration is bundled from [21st.dev](https://cdn.21st.dev/assets/mirror/35/354f63f88b57aceea4536df0c0cff0c3592aa46fe887ff910751fefc12f3e76c.gif). Rice Lens screenshots and research evidence come from [Joy’s repository](https://github.com/0xJoy07/rice-lens). The rice-leaf photo is by Sadia Afrin Rimi and Md Jalal Uddin Chowdhury, CC BY 4.0. See public/media/rice-attribution.json for the dataset, source image and processing details.
