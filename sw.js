// 이음오피스 모바일 service worker — offline cache
const VERSION = 'ieum-6f80f253f46b'
const CORE = ["./", "./index.html", "./manifest.webmanifest", "./icons/icon-192.png", "./icons/icon-512.png", "./assets/node-zlib-P-wCowD3.js", "./assets/blank-Cg2XAEXo.hwp.wasm", "./assets/GenOfficeGothicKR-Regular-subset-Bkvj_MFZ.woff2", "./assets/SheetScreen-DZEqdKK4.css", "./assets/GenOfficeSansKR-Regular-subset-B22c6P7v.woff2", "./assets/jszip.min-Dym-9JEL.js", "./assets/PdfScreen-BTq0o-r0.js", "./assets/PdfScreen-Cwr8AHvt.css", "./assets/index-OrRPgtAB.js", "./assets/index-CT7Fo6Wf.css", "./assets/SheetScreen-4_Exn61p.js", "./assets/model-BkJCfy3Q.js", "./assets/PptScreen-DLUql63F.js", "./assets/pdf.worker.min-CHFwMXne.mjs", "./assets/GenOfficeCheLatinKR-Dxa8BmkD.woff2", "./assets/index-70y3N9Zb.js", "./assets/GenOfficeSerifKR-Regular-subset-nbiiZ_31.woff2", "./assets/PptScreen-CHWYEJBs.css", "./assets/node-crypto-lim1gcqD.js"]
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(CORE)).then(() => self.skipWaiting()))
})
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})
self.addEventListener('fetch', (e) => {
  const req = e.request
  if (req.method !== 'GET') return
  const url = new URL(req.url)
  if (url.origin !== self.location.origin) return
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone()
          caches.open(VERSION).then((c) => c.put(req, copy))
          return res
        })
        .catch(() => caches.match(req).then((r) => r || caches.match('./index.html'))),
    )
    return
  }
  // Hashed assets never change: cache first, fill the cache on first use (HWP engine, PPT editor).
  e.respondWith(
    caches.match(req).then(
      (hit) =>
        hit ||
        fetch(req).then((res) => {
          if (res.ok && res.status === 200) {
            const copy = res.clone()
            caches.open(VERSION).then((c) => c.put(req, copy))
          }
          return res
        }),
    ),
  )
})
