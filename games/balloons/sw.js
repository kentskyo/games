const prefix = 'bunny-balloons-v'
const version = prefix + '3'
const base = self.registration.scope
const files = [
  'index.html', 'sugoi.wav', 'game.webmanifest',
  'icon-192.png', 'icon-512.png', 'maskable-512.png', 'apple.png'
].map(file => new URL(file, base).href)

self.addEventListener('install', event => event.waitUntil((async () => {
  const cache = await caches.open(version)
  await cache.addAll(files.map(url => new Request(url, { cache: 'reload', redirect: 'error' })))
  await self.skipWaiting()
})()))

self.addEventListener('activate', event => event.waitUntil((async () => {
  for (const key of await caches.keys()) {
    if (key.startsWith(prefix) && key !== version) await caches.delete(key)
  }
  await self.clients.claim()
})()))

// Audio players can request just a slice of the cached victory cheer.
async function audioRange(response, range) {
  const match = /^bytes=(\d*)-(\d*)$/.exec(range)
  if (!match || (!match[1] && !match[2])) return response
  const bytes = await response.arrayBuffer()
  const size = bytes.byteLength
  const start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]))
  const end = match[1] && match[2] ? Math.min(Number(match[2]), size - 1) : size - 1
  if (start > end) return new Response(null, {
    status: 416, headers: { 'Content-Range': 'bytes */' + size }
  })
  return new Response(bytes.slice(start, end + 1), {
    status: 206,
    headers: {
      'Content-Type': 'audio/wav',
      'Accept-Ranges': 'bytes',
      'Content-Length': String(end - start + 1),
      'Content-Range': 'bytes ' + start + '-' + end + '/' + size
    }
  })
}

self.addEventListener('fetch', event => {
  const request = event.request
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  url.search = ''
  const key = url.href === base ? files[0] : url.href
  if (!files.includes(key)) return
  event.respondWith((async () => {
    if (key === files[0]) {
      try {
        const page = await fetch(request)
        if (page.ok) return page
      } catch { /* Fall back to the installed page when offline. */ }
    }
    const cached = await caches.match(key, { cacheName: version })
    if (!cached) return fetch(request)
    const range = request.headers.get('Range')
    return range && key.endsWith('.wav') ? audioRange(cached, range) : cached
  })())
})
