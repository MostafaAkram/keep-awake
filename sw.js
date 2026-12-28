// Service Worker: بيخلّي الصفحة تفتح حتى لو النت فاصل
const CACHE = 'keep-awake-2026.12.28-1434';
const SHELL = ['./', './index.html', './manifest.json', './icon.svg', './privacy.html', './terms.html', './assets/css/app.css', './assets/js/astronomy.min.js', './assets/js/qr.min.js', './hijri.json', './assets/js/core.js', './assets/js/notes.js', './assets/js/features.js', './assets/js/boot.js'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' }))))); 
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);

  // ملفات الصفحة نفسها: نجيب الجديد من النت، ولو مفيش نت نفتح النسخة المتخزنة
  if (e.request.mode === 'navigate' || url.origin === location.origin) {
    e.respondWith(
      // no-cache: البراوزر يتأكد من السيرفر إن الملف اتغير (مش يجيب نسخة قديمة من الكاش بتاعه)
      fetch(new Request(e.request.url, { cache: 'no-cache', credentials: 'same-origin' }))
        .then(res => { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return res; })
        .catch(() => caches.match(e.request).then(r => r || caches.match('./index.html')))
    );
    return;
  }

  // الخط (Cairo): بيتخزن أول مرة ويفضل شغال أوفلاين
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    e.respondWith(
      caches.match(e.request).then(r => r || fetch(e.request).then(res => {
        const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return res;
      }))
    );
  }
  // الطقس والصلاة وجوجل: بتعدّي عادي (الصفحة نفسها بتخزن آخر بيانات)
});

// لما تدوس على إشعار: افتح الصفحة (أو رجّعها قدامك لو مفتوحة)
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    for (const c of list) if ('focus' in c) return c.focus();
    return clients.openWindow('./');
  }));
});
