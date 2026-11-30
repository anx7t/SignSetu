// SignSetu service worker — bump CACHE_VER on each deploy to bust stale assets
const CACHE_VER = 'v2'
const STATIC_CACHE = `signsetu-static-${CACHE_VER}`
const MP_CACHE = `signsetu-mediapipe-${CACHE_VER}`
const CLIPS_CACHE = `signsetu-clips-${CACHE_VER}`

// Cross-origin hosts that serve MediaPipe model + WASM — cache aggressively
const MP_HOSTS = ['storage.googleapis.com', 'cdn.jsdelivr.net']

// ── lifecycle ────────────────────────────────────────────────────────────────

self.addEventListener('install', () => {
  self.skipWaiting()
})

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys
          .filter(k => k !== STATIC_CACHE && k !== MP_CACHE && k !== CLIPS_CACHE)
          .map(k => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  )
})

// ── fetch ────────────────────────────────────────────────────────────────────

self.addEventListener('fetch', e => {
  const { request } = e
  const url = new URL(request.url)

  // Never intercept dev API routes
  if (url.pathname.startsWith('/api/')) return

  // Cache-First: MediaPipe model (.task) + WASM — large versioned files
  if (MP_HOSTS.some(h => url.hostname === h)) {
    e.respondWith(cacheFirst(MP_CACHE, request))
    return
  }

  // Cache-First: ISL sign clips — cache on first play, serve offline after that
  if (url.pathname.startsWith('/clips/')) {
    e.respondWith(cacheFirst(CLIPS_CACHE, request))
    return
  }

  // Cache-First: Next.js content-hashed static assets
  if (url.pathname.startsWith('/_next/static/')) {
    e.respondWith(cacheFirst(STATIC_CACHE, request))
    return
  }

  // Cache-First: Google Fonts (versioned CSS + woff2)
  if (url.hostname === 'fonts.gstatic.com' || url.hostname === 'fonts.googleapis.com') {
    e.respondWith(cacheFirst(STATIC_CACHE, request))
    return
  }

  // Network-First: navigation — serve cached shell only when offline
  if (request.mode === 'navigate') {
    e.respondWith(networkFirst(STATIC_CACHE, request))
  }
})

// ── strategies ───────────────────────────────────────────────────────────────

async function cacheFirst(cacheName, request) {
  const cache = await caches.open(cacheName)
  const cached = await cache.match(request)
  if (cached) return cached
  try {
    const res = await fetch(request)
    if (res.ok) cache.put(request, res.clone())
    return res
  } catch {
    return new Response('Offline', { status: 503, statusText: 'Service Unavailable' })
  }
}

async function networkFirst(cacheName, request) {
  const cache = await caches.open(cacheName)
  try {
    const res = await fetch(request)
    if (res.ok) cache.put(request, res.clone())
    return res
  } catch {
    return (await cache.match(request)) ??
      new Response('Offline', { status: 503, statusText: 'Service Unavailable' })
  }
}
