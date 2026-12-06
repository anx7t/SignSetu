// SignSetu service worker — bump CACHE_VER on each deploy to bust stale assets
const CACHE_VER = 'v3'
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

  // Cache-First: ISL sign clips — full-file fetch so 206 range requests don't
  // block caching (browsers refuse to cache 206 Partial Content via cache.put).
  if (url.pathname.startsWith('/clips/')) {
    e.respondWith(clipsStrategy(request))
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

// Video clips need special handling: browsers fetch video with Range headers
// (response 206), which cache.put() refuses. Strategy:
//   cache miss  → fetch full file (no Range) → cache the 200 → slice for caller
//   cache hit   → slice the cached blob to satisfy any Range header (Safari requires this)
async function clipsStrategy(request) {
  const cache = await caches.open(CLIPS_CACHE)
  const cacheKey = new Request(request.url)        // key without Range header
  const cached = await cache.match(cacheKey)
  if (cached) return serveRange(cached, request)

  try {
    const full = await fetch(request.url)          // fetch full file, no Range
    if (full.ok) await cache.put(cacheKey, full.clone())
    return serveRange(full, request)
  } catch {
    return new Response('Offline', { status: 503, statusText: 'Service Unavailable' })
  }
}

// Slice a full (200) cached response to satisfy a Range request.
// Required by Safari, which won't play video unless the server honours Range.
async function serveRange(response, request) {
  const range = request.headers.get('Range')
  if (!range || response.status === 206) return response  // already partial or no range needed

  const blob = await response.clone().blob()
  const total = blob.size
  const [, s, e] = range.match(/bytes=(\d+)-(\d*)/) ?? []
  const start = parseInt(s, 10)
  const end = e ? parseInt(e, 10) : total - 1

  return new Response(blob.slice(start, end + 1), {
    status: 206,
    headers: {
      'Content-Type': response.headers.get('Content-Type') ?? 'video/mp4',
      'Content-Range': `bytes ${start}-${end}/${total}`,
      'Content-Length': String(end - start + 1),
      'Accept-Ranges': 'bytes',
    },
  })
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
