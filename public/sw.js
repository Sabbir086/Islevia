const SHELL_CACHE = "islevia-shell-v8";
const RUNTIME_CACHE = "islevia-runtime-v8";

const PRECACHE_URLS = [
  "/",
  "/islands",
  "/islands/niltir",
  "/islands/mossreach",
  "/islands/tideglass",
  "/islands/rainhaven",
  "/routes",
  "/conditions",
  "/providers",
  "/plan",
  "/requests",
  "/manifest.webmanifest",
  "/branding/islevia-logo.png",
  "/images/hero/vespera-hero.webp",
  "/images/islands/niltir.webp",
  "/images/islands/mossreach.webp",
  "/images/islands/tideglass.webp",
  "/images/islands/rainhaven.webp",
  "/icons/icon-192.svg",
  "/icons/icon-512.svg",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE).then((cache) =>
      Promise.allSettled(
        PRECACHE_URLS.map(async (path) => {
          const response = await fetch(path, { cache: "no-cache" });
          if (response && response.ok) {
            await cache.put(path, response);
          }
        }),
      ),
    ),
  );
});

self.addEventListener("activate", (event) => {
  const allowed = new Set([SHELL_CACHE, RUNTIME_CACHE]);
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => !allowed.has(key))
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") {
    return;
  }

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) {
    return;
  }

  // Never cache private inquiry API responses or dynamic API payloads.
  if (url.pathname.startsWith("/api/")) {
    return;
  }

  // Navigation requests: network-first with cached route or app-shell fallback.
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(SHELL_CACHE).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() =>
          caches
            .match(request)
            .then((cached) => cached || caches.match("/")),
        ),
    );
    return;
  }

  // Content-hashed Next.js static bundles: cache-first.
  if (url.pathname.startsWith("/_next/static/")) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) {
          return cached;
        }
        return fetch(request).then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches
              .open(RUNTIME_CACHE)
              .then((cache) => cache.put(request, copy));
          }
          return response;
        });
      }),
    );
    return;
  }

  // Local imagery, icons, branding, and manifest: stale-while-revalidate.
  if (
    url.pathname.startsWith("/images/") ||
    url.pathname.startsWith("/icons/") ||
    url.pathname.startsWith("/branding/") ||
    url.pathname === "/manifest.webmanifest"
  ) {
    event.respondWith(
      caches.match(request).then((cached) => {
        const networkFetch = fetch(request)
          .then((response) => {
            if (response && response.ok) {
              const copy = response.clone();
              caches
                .open(RUNTIME_CACHE)
                .then((cache) => cache.put(request, copy));
            }
            return response;
          })
          .catch(() => cached);

        return cached || networkFetch;
      }),
    );
  }
});
