// Offline cache for Python Games. Version changes whenever any file changes.
var VERSION = '6843d3501893';
var CACHE = 'python-games-' + VERSION;
var FILES = ["./", "index.html", "manifest.webmanifest", "fonts/Baloo2-700-latin-ext.woff2", "fonts/Baloo2-700-latin.woff2", "fonts/Baloo2-800-latin-ext.woff2", "fonts/Baloo2-800-latin.woff2", "fonts/Cinzel-700-latin-ext.woff2", "fonts/Cinzel-700-latin.woff2", "fonts/Exo2-700-latin-ext.woff2", "fonts/Exo2-700-latin.woff2", "fonts/Fredoka-500-latin-ext.woff2", "fonts/Fredoka-500-latin.woff2", "fonts/Fredoka-600-latin-ext.woff2", "fonts/Fredoka-600-latin.woff2", "fonts/Fredoka-700-latin-ext.woff2", "fonts/Fredoka-700-latin.woff2", "fonts/GrenzeGotisch-600-latin-ext.woff2", "fonts/GrenzeGotisch-600-latin.woff2", "fonts/Inter-400-latin-ext.woff2", "fonts/Inter-400-latin.woff2", "fonts/Inter-600-latin-ext.woff2", "fonts/Inter-600-latin.woff2", "fonts/Inter-700-latin-ext.woff2", "fonts/Inter-700-latin.woff2", "fonts/JetBrainsMono-400-latin-ext.woff2", "fonts/JetBrainsMono-400-latin.woff2", "fonts/JetBrainsMono-600-latin-ext.woff2", "fonts/JetBrainsMono-600-latin.woff2", "fonts/JetBrainsMono-700-latin-ext.woff2", "fonts/JetBrainsMono-700-latin.woff2", "fonts/Nunito-400-latin-ext.woff2", "fonts/Nunito-400-latin.woff2", "fonts/Nunito-700-latin-ext.woff2", "fonts/Nunito-700-latin.woff2", "fonts/Nunito-800-latin-ext.woff2", "fonts/Nunito-800-latin.woff2", "fonts/fonts.css", "games/bake-shop.html", "games/bakery-rush.html", "games/codeling-trails.html", "games/crystal-arcana.html", "games/dungeon-of-python.html", "games/flight-school.html", "games/order-up.html", "games/pantry-modules.html", "games/recipe-functions.html", "games/spellseed-farm.html", "icons/icon-180.png", "icons/icon-192.png", "icons/icon-512.png"];

function tell(msg){ return self.clients.matchAll({includeUncontrolled:true}).then(function(cs){ cs.forEach(function(c){ c.postMessage(msg); }); }); }

self.addEventListener('install', function(e){
  e.waitUntil(caches.open(CACHE).then(function(cache){
    var done = 0;
    return Promise.all(FILES.map(function(f){
      return cache.match(f).then(function(hit){
        if (hit) return;
        return fetch(new Request(f, {cache:'reload'})).then(function(r){
          if (!r.ok) throw new Error(f + ' ' + r.status);
          return cache.put(f, r);
        });
      }).then(function(){ done++; tell({type:'progress', done:done, total:FILES.length}); });
    }));
  }).then(function(){ return self.skipWaiting(); })
    .catch(function(err){ tell({type:'error'}); throw err; }));
});

self.addEventListener('activate', function(e){
  e.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.filter(function(k){ return k.indexOf('python-games-') === 0 && k !== CACHE; })
      .map(function(k){ return caches.delete(k); }));
  }).then(function(){ return self.clients.claim(); })
    .then(function(){ return tell({type:'ready'}); }));
});

self.addEventListener('message', function(e){
  if (e.data && e.data.type === 'check') {
    caches.open(CACHE).then(function(c){ return c.keys(); }).then(function(keys){
      if (keys.length >= FILES.length) e.source.postMessage({type:'ready'});
    });
  }
});

self.addEventListener('fetch', function(e){
  var req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(caches.open(CACHE).then(function(cache){
    return cache.match(req, {ignoreSearch:true}).then(function(hit){
      if (hit) return hit;
      var u = new URL(req.url);
      if (u.pathname.endsWith('/')) return cache.match(u.pathname + 'index.html').then(function(h){ return h || fetch(req); });
      return fetch(req);
    });
  }));
});
