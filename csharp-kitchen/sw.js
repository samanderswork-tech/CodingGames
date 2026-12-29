// Service worker: saves every file the first time you open the game,
// so it keeps working with no internet (phone or computer).
// It only touches its own caches, so the Python games next door keep theirs.
// When you change any file, bump VERSION so devices pick up the new copy.
const VERSION = "csharp-kitchen-v1";
const FILES = [
  "./", "index.html", "fonts.css", "manifest.webmanifest",
  "fonts/jersey-15.woff2", "fonts/nunito.woff2", "fonts/jetbrains-mono.woff2",
  "icons/icon-192.png", "icons/icon-512.png", "icons/icon-maskable-512.png", "icons/apple-touch-icon.png"
];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith("csharp-kitchen-") && k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Try the saved copy first; if it's missing, fetch it and save it for next time.
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then(hit => hit || fetch(e.request).then(res => {
      if (res.ok && new URL(e.request.url).origin === location.origin) {
        const copy = res.clone();
        caches.open(VERSION).then(c => c.put(e.request, copy));
      }
      return res;
    }).catch(() => caches.match("index.html")))
  );
});
