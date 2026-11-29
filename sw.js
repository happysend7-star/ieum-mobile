// 이음오피스 모바일 service worker — offline cache
const VERSION = 'ieum-b0fda6c3c795'
const CORE = ["./", "./index.html", "./manifest.webmanifest", "./icons/icon-192.png", "./icons/icon-512.png", "./assets/PptScreen-CyPp-i_B.js", "./assets/SheetScreen-CaXLneVS.js", "./assets/index-pzd8-vet.js", "./assets/index-CzhqNsur.css", "./assets/jszip.min-DOFNoHC9.js", "./assets/blank-Cg2XAEXo.hwp.wasm", "./assets/GenOfficeGothicKR-Regular-subset-Bkvj_MFZ.woff2", "./assets/SheetScreen-DZEqdKK4.css", "./assets/GenOfficeSansKR-Regular-subset-B22c6P7v.woff2", "./assets/PdfScreen-Cwr8AHvt.css", "./assets/node-zlib-Nwi2HQBh.js", "./assets/model-w88Pita9.js", "./assets/pdf.worker.min-CHFwMXne.mjs", "./assets/index-CWmVSgQB.js", "./assets/GenOfficeCheLatinKR-Dxa8BmkD.woff2", "./assets/GenOfficeSerifKR-Regular-subset-nbiiZ_31.woff2", "./assets/PptScreen-CHWYEJBs.css", "./assets/node-crypto-lim1gcqD.js", "./assets/PdfScreen-6x9TVWAl.js"]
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
