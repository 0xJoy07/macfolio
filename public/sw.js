const version = "joyos-offline-next-1";
self.addEventListener("install", (event) =>
  event.waitUntil(
    (async () => {
      const response = await fetch("/offline", { cache: "reload" });
      if (!response.ok) throw Error("Offline page unavailable");
      const markup = (await response.text()).replace(
        /<script\b[^>]*>[\s\S]*?<\/script>/gi,
        "",
      );
      const cache = await caches.open(version);
      const document = markup.replace(
        "</body>",
        '<script>document.querySelector(".recovery button").onclick=()=>location.pathname.startsWith("/offline")?location.assign("/"):location.reload()</script></body>',
      );
      const styles = [...document.matchAll(/<link\b[^>]*>/gi)]
        .map((m) => m[0])
        .filter((t) => t.includes('rel="stylesheet"'))
        .map((t) => t.match(/href="([^"]+)"/)?.[1].replaceAll("&amp;", "&"))
        .filter(Boolean);
      await cache.addAll([...new Set([...styles, "/media/offline.gif"])]);
      await cache.put(
        "/offline",
        new Response(document, {
          headers: { "Content-Type": "text/html; charset=utf-8" },
        }),
      );
      await self.skipWaiting();
    })(),
  ),
);
self.addEventListener("activate", (event) =>
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys())
        if (key.startsWith("joyos-offline-") && key !== version)
          await caches.delete(key);
      await self.clients.claim();
    })(),
  ),
);
self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET" || new URL(req.url).origin !== self.location.origin)
    return;
  if (req.mode === "navigate")
    event.respondWith(fetch(req).catch(() => caches.match("/offline")));
  else if (
    req.destination === "style" ||
    new URL(req.url).pathname === "/media/offline.gif"
  )
    event.respondWith(caches.match(req).then((hit) => hit || fetch(req)));
});
