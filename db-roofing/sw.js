// Replaced by the prerender step with this build's content hashes.
const prefix = 'db-roofing:' + new URL(self.registration.scope).pathname + ':'
const current = prefix + 'b925d605667c'
const shell = ["./","./404.html","./mark.svg","./scene/dusk.webp","./scene/dusk-mobile.webp","./assets/index-BHmuvoqg.js","./assets/index-JjaPOI-l.css","./assets/manrope-latin-wght-normal-B6Sd7_ZV.woff2","./assets/qrcode-DJw-22Yv.js","./assets/space-grotesk-latin-wght-normal-BhU9QXUp.woff2"]
const home = self.registration.scope
self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(current)
      await cache.addAll(shell.map((name) => new Request(new URL(name, home), { cache: 'reload' })))
      await self.skipWaiting()
    })(),
  )
})
self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys()
      await Promise.all(
        names.filter((k) => k.startsWith(prefix) && k !== current).map((k) => caches.delete(k)),
      )
      await self.clients.claim()
    })(),
  )
})
self.addEventListener('fetch', (event) => {
  const request = event.request
  if (request.method !== 'GET' || !request.url.startsWith(home)) return
  const url = new URL(request.url)
  if (request.mode === 'navigate') {
    event.respondWith(
      (async () => {
        try {
          return await fetch(request)
        } catch {
          const cache = await caches.open(current)
          const isHome = [home, home + 'index.html'].includes(url.origin + url.pathname)
          const result = await cache.match(isHome ? home : home + '404.html')
          return result || Response.error()
        }
      })(),
    )
  } else if (!url.search && /\.(?:webp|woff2|svg|js|css)$/.test(url.pathname)) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(current)
        const hit = await cache.match(request)
        if (hit) return hit
        const result = await fetch(request)
        if (result.status === 200 && result.type === 'basic') {
          try {
            await cache.put(request, result.clone())
          } catch {
            /* limited device storage */
          }
        }
        return result
      })(),
    )
  }
})
