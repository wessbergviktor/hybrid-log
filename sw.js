/* Hybrid Log service worker. Change VERSION with every release: that is what makes phones pick up new files. */
const VERSION = '3.0.0';
const CACHE = 'hybrid-log-' + VERSION;            /* other apps share this domain, so only caches with this prefix are touched */
const FILES = ['./', 'manifest.webmanifest', 'icon.png'];
const ROOT = new URL('./', self.location).pathname;

self.addEventListener('install', e => e.waitUntil(
  caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'reload'}))))));

self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('hybrid-log-') && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));

self.addEventListener('message', e => { if (e.data === 'skip-waiting') self.skipWaiting(); });

self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith(ROOT)) return;
  const name = u.pathname.slice(ROOT.length), key = name === '' || name === 'index.html' ? './' : name;
  if (!FILES.includes(key)) return;                /* anything else on the domain is left alone */
  e.respondWith(caches.open(CACHE).then(c => c.match(new URL(key, self.location).href)).then(r => r || fetch(e.request)));
});
