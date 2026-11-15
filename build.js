// index.html(원본)을 배포용 site/index.html로 만든다.
// 원본은 Claude 미리보기 링크용이라 <html>, <head>가 없으므로 여기서 감싸고,
// 앱처럼 쓰기(PWA)에 필요한 태그와 서비스 워커 등록 코드를 넣는다.
// 실행: node build.js
const fs = require("fs");
const path = require("path");

const src = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const cut = src.indexOf("</style>") + "</style>".length;
const headPart = src.slice(0, cut)
  .replace(/<meta name="claude:viewport-fit-sides"[^>]*>\s*/, "");
const bodyPart = src.slice(cut).trim();

const extraHead = `<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="description" content="불교 말씀을 한 줄, 한 구절씩 따라 적는 필사">
<meta name="theme-color" content="#E7ECE8" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#151A18" media="(prefers-color-scheme: dark)">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="말씀 필사">
<meta name="apple-mobile-web-app-status-bar-style" content="default">
<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" href="icons/icon-192.png" type="image/png">
<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">
<style>
  /* 미리보기 링크가 대신 넣어 주던 기본 설정 */
  :root { padding-top: env(safe-area-inset-top, 0px); padding-bottom: env(safe-area-inset-bottom, 0px); }
  body { margin: 0; }
  img { max-width: 100%; }
  [hidden] { display: none !important; }
</style>`;

const swRegister = `<script>
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => { navigator.serviceWorker.register("sw.js").catch(() => {}); });
}
</script>`;

const out = `<!doctype html>
<html lang="ko">
<head>
${extraHead}
${headPart}
</head>
<body>
${bodyPart}
${swRegister}
</body>
</html>
`;

fs.mkdirSync(path.join(__dirname, "site"), { recursive: true });
fs.writeFileSync(path.join(__dirname, "site", "index.html"), out);

// 서비스 워커: 화면 내용이 바뀔 때마다 보관함 이름이 바뀌도록 지문(해시)을 붙인다.
// 그래야 휴대폰에 보관된 옛 화면이 새 화면으로 바뀐다.
const crypto = require("crypto");
const swSrc = fs.readFileSync(path.join(__dirname, "sw.js"), "utf8");
const stamp = crypto.createHash("sha1").update(out + swSrc).digest("hex").slice(0, 10);
fs.writeFileSync(
  path.join(__dirname, "site", "sw.js"),
  swSrc.replace(/const CACHE = "[^"]*";/, `const CACHE = "malsseum-pilsa-${stamp}";`)
);
console.log(`site/index.html, site/sw.js 생성 완료 (보관함 ${stamp})`);
