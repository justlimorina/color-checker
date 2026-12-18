const CACHE_NAME = 'color-checker-v17';
const ASSETS = [
    './',
    'index.html',
    'manifest.json',
    'assets/styles.css',
    'assets/images/amelia_logo.svg',
    'assets/images/favicon.svg',
    'assets/images/logo-black.svg',
    'assets/images/logo-white.svg',
    'assets/images/samples/portrait.jpg',
    'assets/images/samples/product.jpg',
    'assets/images/samples/interior.jpg',
    'assets/images/samples/forest.jpg',
    'assets/images/samples/sunset.jpg',
    'assets/images/samples/poster.jpg',
    'assets/script/config.js',
    'assets/script/projects.js',
    'assets/script/utils.js',
    'assets/script/colornames.bestof.js',
    'assets/script/shared/layout.js',
    'assets/script/shared/m3-theme.js',
    'assets/script/shared/nav-items.js',
    'assets/script/shared/landing-palette.js',
    'assets/script/shared/landing.js',
    'generator/',
    'generator/index.html',
    'generator/script.js',
    'image-extractor/',
    'image-extractor/index.html',
    'image-extractor/script.js',
    'md3-theme-creator/',
    'md3-theme-creator/index.html',
    'md3-theme-creator/script.js',
    'contrast-checker/',
    'contrast-checker/index.html',
    'contrast-checker/script.js',
    'matrix/',
    'matrix/index.html',
    'matrix/script.js',
    'css-gradient-generator/',
    'css-gradient-generator/index.html',
    'css-gradient-generator/script.js',
    'assets/vendor/material-web.js',
    'assets/vendor/material-color-utilities.js',
];

// Install Event - cache core assets
self.addEventListener('install', event => {
    event.waitUntil(
        caches.open(CACHE_NAME).then(cache => {
            return cache.addAll(ASSETS);
        }).then(() => self.skipWaiting())
    );
});

// Activate Event - clean old caches
self.addEventListener('activate', event => {
    event.waitUntil(
        caches.keys().then(keys => {
            return Promise.all(
                keys.map(key => {
                    if (key !== CACHE_NAME) {
                        return caches.delete(key);
                    }
                })
            );
        }).then(() => self.clients.claim())
    );
});

const NETWORK_FIRST_DESTINATIONS = new Set(['document', 'style', 'script', 'worker']);

function isFreshAsset(request, url) {
    const sameOrigin = url.origin === self.location.origin;
    if (!sameOrigin) return false;
    if (request.mode === 'navigate') return true;
    if (NETWORK_FIRST_DESTINATIONS.has(request.destination)) return true;
    return /\.(?:html|css|js)$/.test(url.pathname);
}

async function networkFirst(request, { navigation = false } = {}) {
    const cache = await caches.open(CACHE_NAME);
    try {
        const response = await fetch(request);
        if (response && response.status === 200) {
            await cache.put(request, response.clone());
        }
        return response;
    } catch (error) {
        const cached = await cache.match(request);
        if (cached) return cached;
        if (navigation) {
            const fallback = await cache.match('index.html');
            if (fallback) return fallback;
        }
        throw error;
    }
}

async function staleWhileRevalidate(request) {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(request);
    const fetchPromise = fetch(request).then(networkResponse => {
        if (networkResponse && networkResponse.status === 200) {
            const isLocal = networkResponse.type === 'basic';
            const isCDN = request.url.includes('google') || request.url.includes('gstatic');

            if (isLocal || isCDN) {
                cache.put(request, networkResponse.clone());
            }
        }
        return networkResponse;
    }).catch(() => {
        if (cached) return cached;
        if (request.headers.get('accept') && request.headers.get('accept').includes('text/html')) {
            return cache.match('index.html');
        }
    });

    return cached || fetchPromise;
}

// Fetch Event - network-first for documents and code, stale-while-revalidate for media
self.addEventListener('fetch', event => {
    // Only cache GET requests
    if (event.request.method !== 'GET') return;

    const url = new URL(event.request.url);
    if (isFreshAsset(event.request, url)) {
        event.respondWith(networkFirst(event.request, { navigation: event.request.mode === 'navigate' }));
        return;
    }

    event.respondWith(staleWhileRevalidate(event.request));
});
