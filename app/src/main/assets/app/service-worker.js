/* Ultra Tech PWA shell cache. API requests and live device data are never cached. */
const CACHE_NAME = "ultra-tech-shell-modular-v5-stage15-20261128-stage16-final-sources-20261128-automation-final-39835e42";
const APP_SHELL = [
  "./index.html",
  "./core/styles-bundles/ultra-styles-all.css?v=85917ab6a09a",
  "./assets/ultratech-logo.jpg",
  "./qr-vendor.js",
  "./manifest.webmanifest",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-512-maskable.png",
  "./icons/apple-touch-icon.png"
];

self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith("ultra-tech-shell-") && key !== CACHE_NAME).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // App navigation: prefer the latest hosted version, fall back to the offline shell.
  if (request.mode === "navigate") {
    event.respondWith(fetch(request).then(response => {
      if (response && response.ok) {
        const copy = response.clone();
        caches.open(CACHE_NAME).then(cache => cache.put("./index.html", copy));
      }
      return response;
    }).catch(async () => (await caches.match("./index.html"))));
    return;
  }

  // HTML is always network-first so updated UI/switches do not remain stale.
  if (url.pathname === "/app/index.html") {
    event.respondWith(fetch(request).then(response => {
      if (response && response.ok) {
        const copy = response.clone();
        caches.open(CACHE_NAME).then(cache => cache.put("./index.html", copy));
      }
      return response;
    }).catch(() => caches.match("./index.html")));
    return;
  }

  // Fingerprinted modules never change at a given URL. Read cached bytes first.
  // New deployments change each changed module's ?v= fingerprint.
  if ((url.pathname.startsWith(new URL('./core/', self.location.href).pathname) ||
       url.pathname.startsWith(new URL('./widgets/', self.location.href).pathname)) &&
      /^v=[a-f0-9]{12}$/.test(url.search.slice(1))) {
    event.respondWith(caches.open(CACHE_NAME).then(async cache => {
      const cached=await cache.match(request);
      if (cached) return cached;
      const response=await fetch(request);
      if (response.ok) event.waitUntil(cache.put(request,response.clone()));
      return response;
    }));
    return;
  }

  // Cache only the static app shell. Never cache Blynk/device API responses.
  const path = url.pathname;
  if (/\/(manifest\.webmanifest|service-worker\.js|icons\/[^/]+\.png|assets\/[^/]+\.jpg|index\.html)$/.test(path)) {
    event.respondWith(caches.match(request).then(cached => cached || fetch(request).then(response => {
      if (response && response.ok) caches.open(CACHE_NAME).then(cache => cache.put(request, response.clone()));
      return response;
    })));
  }
});


// System-level notifications work when the PWA is not open.
self.addEventListener('push', event => {
  let data={};
  try { data=event.data ? event.data.json() : {}; } catch (_) { data={}; }
  const title=String(data.title || 'ULTRA TECH').slice(0,100);
  const body=String(data.body || 'New device notification').slice(0,250);
  const url=typeof data.url==='string' && data.url.startsWith('/app/') ? data.url : '/app/index.html';
  event.waitUntil(self.registration.showNotification(title,{
    body, icon:'./icons/icon-192.png', badge:'./icons/icon-192.png',
    tag:String(data.tag||'ultra-device').slice(0,100),
    renotify:true, data:{url}, vibrate:[150,70,150]
  }));
});
self.addEventListener('notificationclick',event => {
  event.notification.close();
  const url=new URL((event.notification.data||{}).url||'/app/index.html',self.location.origin);
  if (url.origin!==self.location.origin) return;
  event.waitUntil((async()=>{
    const clientsList=await self.clients.matchAll({type:'window',includeUncontrolled:true});
    for(const client of clientsList){
      if(new URL(client.url).origin===url.origin && new URL(client.url).pathname.startsWith('/app/')){
        await client.focus();return;
      }
    }
    if(self.clients.openWindow)await self.clients.openWindow(url.href);
  })());
});

// UI activation-control refresh 2026-11-12
