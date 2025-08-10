const CACHE_NAME = 'music-playlist-v1';
   const urlsToCache = [
     '/',
     '/index.html',
     '/music/nina/feast.mp3',
     '/music/nina/tarot.mp3',
     '/music/nina/otuan.mp3',
     '/music/hindia/everything.mp3',
     '/music/hindia/bersama.mp3',
     '/music/hindia/rumah.mp3',
     '/music/hindia/evaluasi.mp3',
     '/music/hindia/cincin.mp3',
     '/music/hindia/kitakesana.mp3',
     '/music/nadifbasalamah/bergema.mp3',
     '/music/nadifbasalamah/penjagahati.mp3',
     '/lyrics/nina/feast.js',
     '/lyrics/nina/tarot.js',
     '/lyrics/nina/otuan.js',
     '/lyrics/hindia/everything.js',
     '/lyrics/hindia/bersama.js',
     '/lyrics/hindia/rumah.js',
     '/lyrics/hindia/evaluasi.js',
     '/lyrics/hindia/cincin.js',
     '/lyrics/hindia/kitakesana.js',
     '/lyrics/nadifbasalamah/bergema.js',
     '/lyrics/nadifbasalamah/penjagahati.js',
     '/images/nina/feast.jpg',
     '/images/hindia/hindia.jpg',
     '/images/nadifbasalamah/nadhif.jpg'
   ];

   self.addEventListener('install', event => {
     event.waitUntil(
       caches.open(CACHE_NAME)
         .then(cache => {
           console.log('Menyimpan aset ke cache');
           return cache.addAll(urlsToCache);
         })
         .catch(error => {
           console.error('Gagal menyimpan cache:', error);
         })
     );
     // Langsung aktifkan Service Worker tanpa menunggu
     self.skipWaiting();
   });

   self.addEventListener('fetch', event => {
     event.respondWith(
       caches.match(event.request)
         .then(response => {
           if (response) {
             return response;
           }
           return fetch(event.request)
             .then(response => {
               if (!response || response.status !== 200 || response.type !== 'basic') {
                 return response;
               }
               const responseToCache = response.clone();
               caches.open(CACHE_NAME)
                 .then(cache => {
                   cache.put(event.request, responseToCache);
                 });
               return response;
             })
             .catch(() => {
               // Fallback untuk navigasi (refresh halaman)
               if (event.request.mode === 'navigate') {
                 return caches.match('/index.html');
               }
               // Fallback untuk aset lain (misalnya gambar atau mp3)
               if (event.request.url.includes('.jpg') || event.request.url.includes('.jpeg')) {
                 return caches.match('/images/nina/feast.jpg'); // Gambar default
               }
               if (event.request.url.includes('.mp3')) {
                 return new Response('Musik tidak tersedia offline', { status: 503 });
               }
               return new Response('Aset tidak tersedia offline', { status: 503 });
             });
         })
     );
   });

   self.addEventListener('activate', event => {
     const cacheWhitelist = [CACHE_NAME];
     event.waitUntil(
       caches.keys().then(cacheNames => {
         return Promise.all(
           cacheNames.map(cacheName => {
             if (!cacheWhitelist.includes(cacheName)) {
               return caches.delete(cacheName);
             }
           })
         );
       })
     );
     // Ambil kendali halaman segera
     self.clients.claim();
   });
