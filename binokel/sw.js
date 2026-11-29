// Offline-Cache für eine Spiel-App. VERSION und APP setzt build-ipad.py.
const VERSION = '20261129-141627';
const APP = 'binokel';
const CACHE = APP + '-' + VERSION;
const FONTS = 'spiele-fonts';
const ASSETS = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png', "./wkarten/E10.jpg", "./wkarten/E7.jpg", "./wkarten/EA.jpg", "./wkarten/EK.jpg", "./wkarten/EO.jpg", "./wkarten/EU.jpg", "./wkarten/H10.jpg", "./wkarten/H7.jpg", "./wkarten/HA.jpg", "./wkarten/HK.jpg", "./wkarten/HO.jpg", "./wkarten/HU.jpg", "./wkarten/L10.jpg", "./wkarten/L7.jpg", "./wkarten/LA.jpg", "./wkarten/LK.jpg", "./wkarten/LO.jpg", "./wkarten/LU.jpg", "./wkarten/QUELLE.txt", "./wkarten/S10.jpg", "./wkarten/S7.jpg", "./wkarten/SA.jpg", "./wkarten/SK.jpg", "./wkarten/SO.jpg", "./wkarten/SU.jpg"];
const OWN = new Set(ASSETS.map(a => new URL(a, self.registration.scope).href));

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith(APP + '-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const clean = url.origin + url.pathname;
  if (OWN.has(clean)) {
    // zuerst aus dem Cache (läuft offline), im Hintergrund aktualisieren
    e.respondWith(caches.open(CACHE).then(async c => {
      const hit = await c.match(req, { ignoreSearch: true });
      const net = fetch(req).then(r => { if (r.ok) c.put(req, r.clone()); return r; }).catch(() => hit);
      return hit || net;
    }));
  } else if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    e.respondWith(caches.open(FONTS).then(async c => {
      const hit = await c.match(req);
      if (hit) return hit;
      try { const r = await fetch(req); c.put(req, r.clone()); return r; }
      catch (err) { return new Response('', { status: 504 }); }
    }));
  }
});
