# 🌾 쌀먹 레이더 (Ssalmeok Radar)

한국 주요 커뮤니티의 **기프티콘·설문 응모·무료·0원·포인트·앱테크 퀴즈·쿠폰·핫딜** 게시글을 30분마다 자동 수집하고, 모바일에서도 보기 편한 정적 HTML 대시보드(`docs/index.html`) + **로컬 Chrome 원클릭 자동입력 도우미(`extension/`)**를 함께 제공하는 프로젝트입니다.

## 주요 기능

- **외부 패키지 0개 (Zero-Dependency Node.js 20+)**: `npm install` 없이 GitHub Actions에서 수 초 만에 수집·빌드 완료
- **7개 커뮤니티 게시판 동시 감시**:
  - 뽐뿌 이벤트게시판 (`event2` RSS) / 쿠폰·퀴즈 (`coupon` RSS) / 뽐뿌 게시판 (`ppomppu` RSS) / 재테크 선별 (`money` RSS)
  - 클리앙 알뜰구매 (`jirum`) / 루리웹 핫딜 (`1020` RSS) / 딜바다 국내핫딜 (`deal_domestic`)
- **☕ 기프티콘·설문 특화 감지 & 외부 응모폼 링크 자동 추출**:
  - 스타벅스·커피쿠폰·기프티콘·상품권·만족도 조사·추첨 이벤트를 `☕ 기프티콘·응모` 탭으로 자동 분류
  - 원문에서 **구글폼·네이버폼·설문 페이지 URL**을 자동 추출해 `🚀 바로 응모` 버튼으로 연결
  - **`🚀 미참여 5개 연속 열기`** 버튼으로 안 한 기프티콘 이벤트를 한 번에 새 탭으로 오픈
- **⚡ 로컬 Chrome 원클릭 자동입력 확장프로그램 (`extension/`)**:
  - 이름·휴대폰번호(하이픈 자동 맞춤 + 3칸 분할 입력칸 지원)·이메일·성별·연령대·SNS ID를 **내 브라우저 로컬에만 저장** (외부 전송 없음)
  - 구글폼·네이버폼·모아폼 등을 열면 자동 기입 + 일반 이벤트 페이지에서도 확장 아이콘 클릭 → `⚡ 지금 페이지 채우기` 지원
  - **안전장치**: 개인정보 동의 체크박스 및 최종 제출 버튼은 절대 자동 클릭하지 않고 강조 표시만 해, 1초 확인 후 직접 제출하도록 설계
- **🔔 신규 기프티콘·고득점 쌀먹 푸시 알림 (선택)**:
  - GitHub Secrets에 `DISCORD_WEBHOOK_URL` 또는 `TELEGRAM_BOT_TOKEN` + `TELEGRAM_CHAT_ID`를 등록하면 새 이벤트 감지 시 자동 발송

---

## 1. 로컬 실행 방법

```bash
node src/update.mjs
```

실행 후 `docs/index.html` 파일을 브라우저로 열면 바로 확인할 수 있습니다.

## 2. Chrome 원클릭 자동입력 확장프로그램 설치 (1분)

1. Chrome 주소창에 `chrome://extensions` 입력 후 이동
2. 우측 상단 **개발자 모드** 켜기
3. 좌측 상단 **압축해제된 확장 프로그램을 로드합니다** 클릭 → 이 프로젝트 안의 `extension` 폴더 선택
4. 브라우저 우측 상단 퍼즐 아이콘에서 **쌀먹 응모 도우미**를 클릭해 내 응모 프로필을 입력하고 **💾 저장** 클릭

이제 대시보드에서 **☕ 기프티콘·응모 → 🚀 미참여 5개 연속 열기**를 누르면 각 응모 폼에 내 정보가 자동으로 채워지고, 동의/제출만 눈으로 확인하고 클릭하면 끝납니다!

## 3. GitHub Pages 무료 배포 & 30분 자동 업데이트

1. GitHub에서 새 저장소(Public 권장)를 만들고 푸시합니다:
   ```bash
   git init -b main
   git add .
   git commit -m "feat: ssalmeok radar with gifticon autofill helper"
   git remote add origin https://github.com/<본인아이디>/<저장소이름>.git
   git push -u origin main
   ```
2. **Settings → Pages**에서 Source를 `Deploy from a branch`, Branch를 `main` / `/docs`로 선택 후 **Save**
3. (선택) **Settings → Secrets and variables → Actions**에서 아래 시크릿을 추가하면 신규 기프티콘 알림도 받을 수 있습니다:
   - `DISCORD_WEBHOOK_URL`: 디스코드 채널 웹훅 URL
   - `TELEGRAM_BOT_TOKEN` & `TELEGRAM_CHAT_ID`: 텔레그램 봇 토큰 & 채팅 ID
   - `RADAR_PAGES_URL`: 배포된 내 GitHub Pages 주소

> 참고: 아카라이브·알구몬·퀘이사존 등 Cloudflare 보안 확인(Challenge)이 걸린 사이트는 안정성과 정책 준수를 위해 기본 수집 대상에서 제외되어 있습니다.
