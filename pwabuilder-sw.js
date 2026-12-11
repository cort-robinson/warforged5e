// Bump the version whenever the application shell changes. Activate between sessions.
const CACHE = "warforged-v1";
const FILES = [
  "./",
  "./index.html",
  "./site.webmanifest",
  "./assets/css/table.css",
  "./assets/js/table.js",
  "./assets/js/bestiary.js",
  "./assets/js/combat.js",
  "./assets/js/view.js",
  "./assets/js/forms.js",
  "./assets/art/icons.svg",
  "./assets/art/crest.svg",
  "./assets/art/keep.webp",
  "./assets/art/ice.webp",
  "./assets/art/veil.webp",
  "./assets/art/wyrm.webp",
  "./assets/art/tokens.webp",
  "./assets/fonts/alegreya.woff2",
  "./assets/fonts/cinzel.woff2",
  "./assets/fonts/source-sans-3.woff2",
  "./android-chrome-192x192.png",
  "./android-chrome-512x512.png",
  "./apple-touch-icon.png",
  "./NOTICE.md",
];
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(FILES.map((path) => new Request(path, { cache: "reload" })))),
  );
});
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) =>
        Promise.all(
          names
            .filter((n) => n === "pwabuilder-offline" || (n.startsWith("warforged-v") && n !== CACHE))
            .map((n) => caches.delete(n)),
        ),
      ),
  );
});
self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET" || new URL(event.request.url).origin !== self.location.origin) return;
  event.respondWith(
    caches
      .open(CACHE)
      .then(
        async (cache) => (await cache.match(event.request, { ignoreSearch: true })) || fetch(event.request),
      ),
  );
});
