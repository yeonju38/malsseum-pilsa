// 서비스 워커: 한 번 접속하면 화면과 글꼴을 휴대폰에 보관해 두고,
// 인터넷이 없을 때는 보관본을 보여준다.
// 아래 보관함 이름은 build.js가 배포할 때마다 자동으로 바꾼다. 직접 고치지 않아도 된다.
const CACHE = "malsseum-pilsa-dev";
const SHELL = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/apple-touch-icon.png"
];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;

  // 페이지: 인터넷이 되면 새 화면, 안 되면 보관본
  // 처음 화면(/, /index.html)만 처음 화면 보관본으로 저장한다. 다른 페이지는 그 주소 그대로 보관한다.
  if (req.mode === "navigate") {
    const path = new URL(req.url).pathname;
    const isHome = path.endsWith("/") || path.endsWith("/index.html");
    e.respondWith(
      fetch(req)
        .then(res => {
          if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(isHome ? "./index.html" : req, copy)); }
          return res;
        })
        .catch(() => caches.match(isHome ? "./index.html" : req).then(hit => hit || caches.match("./index.html")))
    );
    return;
  }

  // 그 밖의 파일(글꼴, 아이콘): 보관본이 있으면 그것을, 없으면 받아서 보관
  e.respondWith(
    caches.match(req).then(hit => hit || fetch(req).then(res => {
      if (res && (res.ok || res.type === "opaque")) {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(req, copy));
      }
      return res;
    }))
  );
});
