# 말씀 필사

불교 말씀을 한 줄, 한 구절씩 따라 적는 휴대폰용 필사 사이트입니다.
로그인 없이 바로 쓰고, 기록은 각자의 브라우저에만 남습니다.
말씀은 원문의 뜻을 바탕으로 Claude가 한글로 옮겼습니다.

## 파일

| 파일 | 하는 일 |
| --- | --- |
| `index.html` | 화면과 말씀 원본. 고칠 때는 이 파일을 고친다. |
| `sw.js` | 인터넷 없이도 열리게 하는 서비스 워커 원본 |
| `build.js` | 위 두 파일로 배포용 `site/` 폴더를 만든다 |
| `site/` | 배포되는 폴더 (아이콘, manifest 포함) |
| `server.js` | 내 컴퓨터에서 미리 보는 서버 |
| `make-icons.ps1` | 홈 화면 아이콘을 만든다 (Windows) |
| `vercel.json` | Vercel 배포 설정과 보안 헤더 |

## 내 컴퓨터에서 미리 보기

```bash
node build.js
```

```bash
node server.js
```

브라우저에서 http://localhost:4173 을 연다.

## 배포

이 저장소는 비공개이고, Vercel이 연결되어 있다.
`main` 브랜치에 push하면 Vercel이 `node build.js`를 실행하고 `site/`를 배포한다.
다른 브랜치에 push하면 미리보기 주소가 따로 만들어진다.

보안 헤더(CSP 등)는 `vercel.json`에 있고, `server.js`도 같은 헤더로 미리 보여 준다.
