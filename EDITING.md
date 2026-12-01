# Editing JoyOS

Start at app/page.tsx and components/desktop.tsx. Window chrome, focus and app lifecycle are managed in desktop.tsx. The dock uses distance-based spring magnification in components/dock.tsx. The clock and sign-in states live in components/lock-screen.tsx.

Edit app/globals.css for layout and appearance. Shared UI components live in components/ui and use the @/ alias defined in tsconfig.json. The root components.json maps these paths for the shadcn CLI. Tailwind runs through @tailwindcss/postcss.

Use lib/profile.json for portfolio copy and featured case studies. Run npm run projects:sync to refresh lib/catalog.json. Edit lib/research.ts when the Rice Lens paper status is confirmed. The offline component is components/ui/404-page-not-found.tsx. Bump the cache version in public/sw.js when changing the fallback. Run npm run check and npm run build after editing.
