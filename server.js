// 내 컴퓨터에서 site 폴더를 열어 보는 작은 서버 (설치할 것 없음)
// 실행: node server.js  ->  http://localhost:4173
const http = require("http");
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "site");
const PORT = Number(process.env.PORT) || 4173;
// 배포할 때와 똑같은 보안 헤더를 쓰도록 vercel.json의 headers를 읽어 온다.
const RULES = JSON.parse(fs.readFileSync(path.join(__dirname, "vercel.json"), "utf8")).headers || [];
function headersFor(p) {
  const out = {};
  for (const r of RULES) if (new RegExp("^" + r.source + "$").test(p)) for (const h of r.headers) out[h.key] = h.value;
  return out;
}
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml"
};

http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  if (p.endsWith("/")) p += "index.html";
  const file = path.normalize(path.join(ROOT, p));
  if (!file.startsWith(ROOT)) { res.writeHead(403); return res.end(); }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); return res.end("not found"); }
    res.writeHead(200, {
      "Content-Type": TYPES[path.extname(file)] || "application/octet-stream",
      "Cache-Control": "no-cache",
      ...headersFor(p)
    });
    res.end(data);
  });
}).listen(PORT, () => console.log(`http://localhost:${PORT}`));
