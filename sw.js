// === SERVICE WORKER : permet de jouer hors ligne ===
const CACHE_NAME = 'gbg-cache-v7';

const ASSETS = [
  'index.html',
  'index-2048.html',
  'index-achievements.html',
  'index-break-out.html',
  'index-checkers.html',
  'index-connect-four.html',
  'index-daily.html',
  'index-frogger.html',
  'index-mastermind.html',
  'index-memory.html',
  'index-minesweeper.html',
  'offline.html',
  'index-pong.html',
  'index-records.html',
  'index-rock-paper-scissors.html',
  'index-snake.html',
  'index-solitaire.html',
  'index-space-invaders.html',
  'index-sudoku.html',
  'index-tic-tac-toe.html',
  'index-wack-a-mole.html',
  'site.css',
  'accessibility.css',
  'styles.css',
  'styles-daily.css',
  'style-2048.css',
  'styles-break-out.css',
  'style-checkers.css',
  'style-connect-four.css',
  'style-frogger.css',
  'style-mastermind.css',
  'style-memory.css',
  'style-minesweeper.css',
  'style-pong.css',
  'styles-rock-paper-scissors.css',
  'style-snake.css',
  'style-solitaire.css',
  'style-space-invaders.css',
  'style-sudoku.css',
  'styles-tic-tac-toe.css',
  'styles-wack-a-mole.css',
  'site.js',
  'app-home.js',
  'app-2048.js',
  'app-achievements.js',
  'app-daily.js',
  'app-break-out.js',
  'AI-checkers.js',
  'board-checkers.js',
  'game-checkers.js',
  'main-checkers.js',
  'piece-checkers.js',
  'app-connect-four.js',
  'app-frogger.js',
  'app-mastermind.js',
  'app-memory.js',
  'app-minesweeper.js',
  'app-pong.js',
  'app-records.js',
  'app-rock-paper-scissors.js',
  'app-snake.js',
  'app-solitaire.js',
  'app-space-invaders.js',
  'app-sudoku.js',
  'app-tic-tac-toe.js',
  'app-wack-a-mole.js',
  'favicon.svg',
  'invader-space-invaders.png',
  'tireur-space-invaders.png',
  'laser-space-invaders.png',
  'mole.jpg',
  'images/blank.png',
  'images/cheeseburger.png',
  'images/fries.png',
  'images/hotdog.png',
  'images/ice-cream.png',
  'images/milkshake.png',
  'images/pizza.png',
  'images/white.png',
  'icon-192.png',
  'icon-512.png',
  'icon-maskable-512.png',
  'apple-touch-icon.png',
  'og-image.png',
  'manifest.webmanifest'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS))
  );
});

// L'ancienne version attend qu'on clique sur « Recharger » dans la page.
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

// Réseau d'abord (pour avoir les mises à jour), cache ensuite (pour le hors ligne).
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(event.request)
      .then(response => {
        if (response && response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy));
        }
        return response;
      })
      .catch(() => caches.match(event.request, { ignoreSearch: true }).then(cached => {
        if (cached) return cached;
        if (event.request.mode === 'navigate') return caches.match('offline.html');
        return undefined;
      }))
  );
});
