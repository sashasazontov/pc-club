var CACHE = 'locker-v11';
var FILES = ['./index.html','./icon-192.png','./icon-512.png','./css/style.css','./css/mobile.css','./js/data.js','./js/audio.js','./js/sprites.js','./js/render.js','./js/ui.js','./js/game.js','./img/office.png'];
self.addEventListener('install',function(e){
e.waitUntil(caches.open(CACHE).then(function(c){ return c.addAll(FILES); }));
self.skipWaiting();
});
self.addEventListener('activate',function(e){
e.waitUntil(caches.keys().then(function(keys){
return Promise.all(keys.map(function(k){ if(k!==CACHE) return caches.delete(k); }));
}));
self.clients.claim();
});
self.addEventListener('fetch',function(e){
e.respondWith(caches.match(e.request).then(function(r){ return r||fetch(e.request); }));
});
