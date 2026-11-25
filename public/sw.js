/* Gita Scroll service worker — offline reading + safe updates.
 * - Static build assets (/_next/static, icons, fonts): cache-first (content-hashed).
 * - Adhyay content (/content/LANG/N): stale-while-revalidate — instant + offline, refreshed in the background.
 * - Pages: network-first, falling back to the cached copy, then to /offline.
 * - A new version waits until the user taps "Refresh" (SKIP_WAITING message).
 * Bump VERSION when the caching logic changes.
 */
const VERSION = "v6";
const STATIC_CACHE = `gita-static-${VERSION}`;
const PAGE_CACHE = `gita-pages-${VERSION}`;
const CONTENT_CACHE = `gita-content-${VERSION}`;
const PRECACHE = ["/", "/offline", "/mood", "/ask", "/chapters", "/search", "/saved", "/me"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(PAGE_CACHE)
      .then((cache) => cache.addAll(PRECACHE))
      .catch(() => undefined),
  );
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => !k.endsWith(VERSION)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

function isStatic(url) {
  return url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/icons/") || /\.(woff2?|png|ico|svg)$/.test(url.pathname);
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || url.pathname.startsWith("/api/")) return;

  if (url.pathname.startsWith("/content/")) {
    event.respondWith(
      caches.open(CONTENT_CACHE).then(async (cache) => {
        const hit = await cache.match(request);
        const refresh = fetch(request)
          .then((res) => {
            if (res.ok) cache.put(request, res.clone());
            return res;
          })
          .catch(() => undefined);
        if (hit) {
          event.waitUntil(refresh);
          return hit;
        }
        return (await refresh) || Response.error();
      }),
    );
    return;
  }

  if (isStatic(url)) {
    event.respondWith(
      caches.open(STATIC_CACHE).then(async (cache) => {
        const hit = await cache.match(request);
        if (hit) return hit;
        const res = await fetch(request);
        if (res.ok) cache.put(request, res.clone());
        return res;
      }),
    );
    return;
  }

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((res) => {
          // Never keep personal pages (e.g. signed-in views later) on the device.
          const cc = (res.headers.get("Cache-Control") || "").toLowerCase();
          if (res.ok && !cc.includes("private") && !cc.includes("no-store")) {
            const copy = res.clone();
            caches.open(PAGE_CACHE).then((cache) => cache.put(request, copy));
          }
          return res;
        })
        .catch(async () => (await caches.match(request)) || (await caches.match("/offline")) || Response.error()),
    );
  }
});
