import { formatKst } from './utils.mjs';

function safeJsonForScript(obj) {
  return JSON.stringify(obj)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

export function renderHtml(payload) {
  const updatedKst = formatKst(payload.updatedAt);
  const embeddedData = safeJsonForScript(payload);

  return `<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
  <title>🌾 쌀먹 레이더 — 기프티콘·무료·포인트 실시간 대시보드</title>
  <meta name="description" content="뽐뿌, 클리앙, 루리웹, 딜바다의 기프티콘·무료·포인트·퀴즈·쿠폰 쌀먹 이벤트를 30분마다 자동 감지해 정리하는 대시보드" />
  <meta name="theme-color" content="#0f172a" />
  <link rel="manifest" href="./manifest.json" />
  <link rel="icon" href="data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><text y=%22.9em%22 font-size=%2290%22>🌾</text></svg>" />
  <style>
    :root {
      --bg: #0b1120;
      --bg-soft: #111827;
      --surface: #161f33;
      --surface-hover: #1c2740;
      --border: rgba(148, 163, 184, 0.16);
      --border-strong: rgba(148, 163, 184, 0.28);
      --text: #f1f5f9;
      --text-muted: #94a3b8;
      --text-dim: #64748b;
      --accent: #38bdf8;
      --accent-soft: rgba(56, 189, 248, 0.14);
      --green: #10b981;
      --green-soft: rgba(16, 185, 129, 0.15);
      --amber: #f59e0b;
      --amber-soft: rgba(245, 158, 11, 0.16);
      --rose: #fb7185;
      --rose-soft: rgba(251, 113, 133, 0.16);
      --purple: #a78bfa;
      --purple-soft: rgba(167, 139, 250, 0.16);
      --shadow: 0 8px 24px rgba(0, 0, 0, 0.28);
      --radius: 16px;
    }

    html[data-theme="light"] {
      --bg: #f1f5f9;
      --bg-soft: #e2e8f0;
      --surface: #ffffff;
      --surface-hover: #f8fafc;
      --border: rgba(15, 23, 42, 0.09);
      --border-strong: rgba(15, 23, 42, 0.18);
      --text: #0f172a;
      --text-muted: #475569;
      --text-dim: #64748b;
      --accent: #0284c7;
      --accent-soft: rgba(2, 132, 199, 0.1);
      --green: #059669;
      --green-soft: rgba(5, 150, 105, 0.11);
      --amber: #d97706;
      --amber-soft: rgba(217, 119, 6, 0.12);
      --rose: #e11d48;
      --rose-soft: rgba(225, 29, 72, 0.1);
      --purple: #7c3aed;
      --purple-soft: rgba(124, 58, 237, 0.1);
      --shadow: 0 4px 16px rgba(15, 23, 42, 0.06);
    }

    * { box-sizing: border-box; margin: 0; padding: 0; }

    body {
      font-family: -apple-system, BlinkMacSystemFont, "Pretendard", "Apple SD Gothic Neo", "Noto Sans KR", "Malgun Gothic", sans-serif;
      background: var(--bg);
      color: var(--text);
      line-height: 1.5;
      -webkit-font-smoothing: antialiased;
      padding-bottom: 64px;
    }

    a { color: inherit; text-decoration: none; }

    .container {
      max-width: 1120px;
      margin: 0 auto;
      padding: 0 16px;
    }

    /* Header */
    .topbar {
      position: sticky;
      top: 0;
      z-index: 40;
      backdrop-filter: blur(14px);
      -webkit-backdrop-filter: blur(14px);
      background: color-mix(in srgb, var(--bg) 82%, transparent);
      border-bottom: 1px solid var(--border);
    }

    .topbar-inner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 12px 0;
    }

    .brand {
      display: flex;
      align-items: center;
      gap: 10px;
      min-width: 0;
    }

    .brand-icon {
      width: 38px;
      height: 38px;
      border-radius: 12px;
      background: linear-gradient(135deg, #10b981, #0ea5e9);
      display: grid;
      place-items: center;
      font-size: 20px;
      flex-shrink: 0;
      box-shadow: 0 4px 14px rgba(16, 185, 129, 0.28);
    }

    .brand-title {
      font-size: 18px;
      font-weight: 800;
      letter-spacing: -0.02em;
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .live-pill {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      font-size: 11px;
      font-weight: 700;
      padding: 2px 8px;
      border-radius: 999px;
      background: var(--green-soft);
      color: var(--green);
    }

    .live-dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: var(--green);
      animation: pulse 2s infinite;
    }

    @keyframes pulse {
      0%, 100% { opacity: 1; transform: scale(1); }
      50% { opacity: 0.4; transform: scale(1.3); }
    }

    .brand-sub {
      font-size: 12px;
      color: var(--text-muted);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .top-actions {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-shrink: 0;
    }

    .icon-btn {
      height: 36px;
      padding: 0 11px;
      border-radius: 10px;
      border: 1px solid var(--border);
      background: var(--surface);
      color: var(--text);
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      transition: background 0.15s, border-color 0.15s, transform 0.1s;
    }

    .icon-btn:hover { background: var(--surface-hover); border-color: var(--border-strong); }
    .icon-btn:active { transform: scale(0.97); }

    /* Update Banner */
    .update-banner {
      display: none;
      margin-top: 12px;
      padding: 10px 14px;
      border-radius: 12px;
      background: var(--green-soft);
      border: 1px solid color-mix(in srgb, var(--green) 40%, transparent);
      color: var(--green);
      font-size: 13px;
      font-weight: 700;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
    }

    .update-banner.show { display: flex; }

    .update-banner button {
      border: none;
      background: var(--green);
      color: #fff;
      padding: 5px 12px;
      border-radius: 8px;
      font-size: 12px;
      font-weight: 700;
      cursor: pointer;
    }

    /* Stats */
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 10px;
      margin: 16px 0;
    }

    @media (max-width: 700px) {
      .stats-grid { grid-template-columns: repeat(2, 1fr); }
    }

    .stat-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 12px 14px;
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .stat-label {
      font-size: 12px;
      color: var(--text-muted);
      font-weight: 600;
    }

    .stat-value {
      font-size: 22px;
      font-weight: 800;
      letter-spacing: -0.02em;
    }

    .stat-value.green { color: var(--green); }
    .stat-value.amber { color: var(--amber); }
    .stat-value.purple { color: var(--purple); }
    .stat-value.accent { color: var(--accent); }

    /* Main Tabs */
    .tabs {
      display: flex;
      gap: 8px;
      overflow-x: auto;
      scrollbar-width: none;
      padding-bottom: 4px;
      margin-bottom: 12px;
    }
    .tabs::-webkit-scrollbar { display: none; }

    .tab-btn {
      flex: 0 0 auto;
      padding: 9px 14px;
      border-radius: 12px;
      border: 1px solid var(--border);
      background: var(--surface);
      color: var(--text-muted);
      font-size: 13.5px;
      font-weight: 700;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      transition: all 0.15s;
    }

    .tab-btn .count {
      font-size: 11px;
      padding: 1px 6px;
      border-radius: 999px;
      background: var(--bg-soft);
      color: var(--text-muted);
    }

    .tab-btn.active {
      background: var(--accent);
      border-color: var(--accent);
      color: #fff;
    }

    .tab-btn.active .count {
      background: rgba(255, 255, 255, 0.22);
      color: #fff;
    }

    /* Gifticon Batch Runner Bar */
    .batch-bar {
      display: none;
      margin-bottom: 14px;
      padding: 14px 16px;
      border-radius: var(--radius);
      background: linear-gradient(135deg, color-mix(in srgb, var(--purple) 16%, var(--surface)), color-mix(in srgb, var(--accent) 12%, var(--surface)));
      border: 1px solid color-mix(in srgb, var(--purple) 36%, var(--border));
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
    }

    .batch-bar.show { display: flex; }

    .batch-info {
      display: flex;
      flex-direction: column;
      gap: 3px;
    }

    .batch-title {
      font-size: 14px;
      font-weight: 800;
    }

    .batch-sub {
      font-size: 12px;
      color: var(--text-muted);
    }

    .batch-actions {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }

    .primary-btn {
      height: 36px;
      padding: 0 14px;
      border-radius: 10px;
      border: none;
      background: linear-gradient(135deg, #8b5cf6, #0ea5e9);
      color: #fff;
      font-size: 13px;
      font-weight: 700;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      box-shadow: 0 4px 14px rgba(139, 92, 246, 0.3);
      transition: transform 0.12s, filter 0.15s;
    }

    .primary-btn:hover { filter: brightness(1.07); }
    .primary-btn:active { transform: scale(0.97); }

    /* Controls */
    .controls {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 12px;
      margin-bottom: 16px;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .search-row {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
    }

    .search-wrap {
      position: relative;
      flex: 1 1 220px;
    }

    .search-wrap input {
      width: 100%;
      height: 38px;
      padding: 0 12px 0 34px;
      border-radius: 10px;
      border: 1px solid var(--border);
      background: var(--bg);
      color: var(--text);
      font-size: 13.5px;
      outline: none;
    }

    .search-wrap input:focus { border-color: var(--accent); }

    .search-icon {
      position: absolute;
      left: 11px;
      top: 50%;
      transform: translateY(-50%);
      font-size: 14px;
      color: var(--text-dim);
      pointer-events: none;
    }

    .select-control {
      height: 38px;
      padding: 0 10px;
      border-radius: 10px;
      border: 1px solid var(--border);
      background: var(--bg);
      color: var(--text);
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
    }

    .toggle-pill {
      height: 38px;
      padding: 0 12px;
      border-radius: 10px;
      border: 1px solid var(--border);
      background: var(--bg);
      color: var(--text-muted);
      font-size: 12.5px;
      font-weight: 700;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      user-select: none;
    }

    .toggle-pill.active {
      border-color: var(--green);
      background: var(--green-soft);
      color: var(--green);
    }

    .chip-row {
      display: flex;
      gap: 6px;
      overflow-x: auto;
      scrollbar-width: none;
      padding-bottom: 2px;
    }
    .chip-row::-webkit-scrollbar { display: none; }

    .chip {
      flex: 0 0 auto;
      padding: 5px 11px;
      border-radius: 999px;
      border: 1px solid var(--border);
      background: var(--bg);
      color: var(--text-muted);
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.14s;
    }

    .chip:hover { border-color: var(--border-strong); color: var(--text); }

    .chip.active {
      background: var(--accent-soft);
      border-color: var(--accent);
      color: var(--accent);
    }

    /* Card Grid */
    .cards-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 12px;
    }

    @media (max-width: 780px) {
      .cards-grid { grid-template-columns: 1fr; }
    }

    .card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 14px;
      display: flex;
      flex-direction: column;
      gap: 9px;
      transition: transform 0.14s, border-color 0.14s, opacity 0.18s;
      position: relative;
    }

    .card:hover {
      border-color: var(--border-strong);
      transform: translateY(-1px);
    }

    .card.ssalmeok-hot {
      border-color: color-mix(in srgb, var(--amber) 45%, var(--border));
    }

    .card.gifticon-card {
      border-color: color-mix(in srgb, var(--purple) 45%, var(--border));
    }

    .card.tech-hot-card {
      border-color: color-mix(in srgb, var(--accent) 52%, var(--border));
    }

    .badge-price {
      background: var(--green-soft);
      color: var(--green);
      border: 1px solid color-mix(in srgb, var(--green) 35%, transparent);
    }

    .badge-reason {
      background: var(--amber-soft);
      color: var(--amber);
    }

    .card.is-done { opacity: 0.48; }
    .card.is-ended { opacity: 0.55; }

    .card-badges {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 6px;
    }

    .badge {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      font-size: 11px;
      font-weight: 700;
      padding: 2px 8px;
      border-radius: 6px;
      line-height: 1.4;
    }

    .badge-source { color: #fff; }
    .badge-cat { background: var(--bg-soft); color: var(--text); border: 1px solid var(--border); }
    .badge-new { background: var(--rose-soft); color: var(--rose); border: 1px solid color-mix(in srgb, var(--rose) 35%, transparent); }
    .badge-hot { background: var(--amber-soft); color: var(--amber); }
    .badge-deadline { background: var(--accent-soft); color: var(--accent); }
    .badge-form { background: var(--purple-soft); color: var(--purple); }
    .badge-ended { background: rgba(100, 116, 139, 0.2); color: var(--text-muted); }

    .card-body {
      display: flex;
      gap: 12px;
      align-items: flex-start;
    }

    .card-main { flex: 1; min-width: 0; }

    .card-title {
      font-size: 15px;
      font-weight: 700;
      line-height: 1.42;
      word-break: keep-all;
      overflow-wrap: anywhere;
      display: block;
    }

    .card-title:hover { color: var(--accent); }

    .card-snippet {
      margin-top: 5px;
      font-size: 12.5px;
      color: var(--text-muted);
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .answer-row {
      margin-top: 7px;
      display: flex;
      align-items: center;
      gap: 6px;
      flex-wrap: wrap;
    }

    .answer-box {
      padding: 5px 10px;
      border-radius: 9px;
      background: var(--green-soft);
      border: 1px dashed color-mix(in srgb, var(--green) 45%, transparent);
      color: var(--green);
      font-size: 12.5px;
      font-weight: 700;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      max-width: 100%;
    }

    .copy-ans-btn {
      height: 28px;
      padding: 0 9px;
      border-radius: 8px;
      border: 1px solid color-mix(in srgb, var(--green) 45%, transparent);
      background: var(--green-soft);
      color: var(--green);
      font-size: 11.5px;
      font-weight: 700;
      cursor: pointer;
    }

    .copy-ans-btn:hover { filter: brightness(1.1); }

    .card-thumb {
      width: 68px;
      height: 68px;
      border-radius: 10px;
      object-fit: cover;
      flex-shrink: 0;
      background: var(--bg-soft);
      border: 1px solid var(--border);
    }

    .card-footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding-top: 8px;
      border-top: 1px solid var(--border);
      font-size: 12px;
      color: var(--text-muted);
      flex-wrap: wrap;
    }

    .meta-left {
      display: flex;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;
    }

    .card-actions {
      display: flex;
      align-items: center;
      gap: 6px;
      flex-shrink: 0;
      flex-wrap: wrap;
    }

    .mini-btn {
      height: 28px;
      padding: 0 9px;
      border-radius: 8px;
      border: 1px solid var(--border);
      background: var(--bg);
      color: var(--text-muted);
      font-size: 11.5px;
      font-weight: 700;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 4px;
      transition: all 0.14s;
    }

    .mini-btn:hover { border-color: var(--border-strong); color: var(--text); }
    .mini-btn.done-active { background: var(--green-soft); border-color: var(--green); color: var(--green); }
    .mini-btn.star-active { background: var(--amber-soft); border-color: var(--amber); color: var(--amber); }
    .mini-btn.entry-cta {
      background: linear-gradient(135deg, #8b5cf6, #0ea5e9);
      border-color: transparent;
      color: #fff;
    }

    .empty-state {
      grid-column: 1 / -1;
      text-align: center;
      padding: 56px 20px;
      background: var(--surface);
      border: 1px dashed var(--border-strong);
      border-radius: var(--radius);
      color: var(--text-muted);
    }

    .empty-state .emoji { font-size: 36px; margin-bottom: 8px; }

    /* Modal */
    .modal-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(2, 6, 23, 0.65);
      backdrop-filter: blur(4px);
      display: none;
      align-items: center;
      justify-content: center;
      padding: 16px;
      z-index: 60;
    }

    .modal-backdrop.open { display: flex; }

    .modal {
      width: 100%;
      max-width: 500px;
      background: var(--surface);
      border: 1px solid var(--border-strong);
      border-radius: 18px;
      padding: 18px;
      box-shadow: var(--shadow);
    }

    .modal-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 12px;
    }

    .source-list {
      display: flex;
      flex-direction: column;
      gap: 8px;
      max-height: 60vh;
      overflow-y: auto;
    }

    .source-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 9px 12px;
      border-radius: 10px;
      background: var(--bg);
      border: 1px solid var(--border);
      font-size: 13px;
    }

    .status-ok { color: var(--green); font-weight: 700; }
    .status-err { color: var(--rose); font-weight: 700; }

    .toast {
      position: fixed;
      bottom: 22px;
      left: 50%;
      transform: translateX(-50%) translateY(20px);
      background: #0f172a;
      color: #f8fafc;
      border: 1px solid rgba(148, 163, 184, 0.3);
      padding: 10px 16px;
      border-radius: 999px;
      font-size: 13px;
      font-weight: 700;
      opacity: 0;
      pointer-events: none;
      transition: all 0.2s;
      z-index: 80;
      box-shadow: var(--shadow);
    }

    .toast.show {
      opacity: 1;
      transform: translateX(-50%) translateY(0);
    }

    footer {
      margin-top: 28px;
      text-align: center;
      font-size: 12px;
      color: var(--text-dim);
    }
  </style>
</head>
<body>
  <header class="topbar">
    <div class="container topbar-inner">
      <div class="brand">
        <div class="brand-icon">🌾</div>
        <div>
          <div class="brand-title">
            쌀먹 레이더
            <span class="live-pill"><span class="live-dot"></span>30분 자동갱신</span>
          </div>
          <div class="brand-sub" id="updatedLabel">마지막 업데이트: ${updatedKst} KST</div>
        </div>
      </div>
      <div class="top-actions">
        <button class="icon-btn" id="notifyToggleBtn" title="새 IT 초특가·기프티콘 브라우저 알림 켜기">🔔 알람</button>
        <button class="icon-btn" id="sourceStatusBtn" title="수집 소스 상태 보기">📡 소스</button>
        <button class="icon-btn" id="themeToggleBtn" title="다크/라이트 테마 전환">🌓</button>
      </div>
    </div>
  </header>

  <main class="container">
    <div class="update-banner" id="updateBanner">
      <span>✨ 새로운 기프티콘·쌀먹 이벤트가 업데이트되었습니다!</span>
      <button onclick="location.reload()">새로고침</button>
    </div>

    <section class="stats-grid">
      <div class="stat-card">
        <span class="stat-label">💻 IT·전자 초특가</span>
        <span class="stat-value accent" id="statTechHot">0</span>
      </div>
      <div class="stat-card">
        <span class="stat-label">☕ 기프티콘·응모</span>
        <span class="stat-value purple" id="statGifticon">0</span>
      </div>
      <div class="stat-card">
        <span class="stat-label">🌾 전체 쌀먹 추천</span>
        <span class="stat-value green" id="statSsalmeok">0</span>
      </div>
      <div class="stat-card">
        <span class="stat-label">⚡ 신규 (최근 2시간)</span>
        <span class="stat-value amber" id="statNew">0</span>
      </div>
    </section>

    <nav class="tabs" id="mainTabs">
      <button class="tab-btn active" data-tab="tech">💻 IT·전자 초특가 <span class="count" id="tabCountTech">0</span></button>
      <button class="tab-btn" data-tab="ssalmeok">🌾 쌀먹 추천 <span class="count" id="tabCountSsalmeok">0</span></button>
      <button class="tab-btn" data-tab="gifticon">☕ 기프티콘·응모 <span class="count" id="tabCountGifticon">0</span></button>
      <button class="tab-btn" data-tab="new">⚡ 신규 NEW <span class="count" id="tabCountNew">0</span></button>
      <button class="tab-btn" data-tab="all">🛒 전체 핫딜 <span class="count" id="tabCountAll">0</span></button>
      <button class="tab-btn" data-tab="bookmarked">⭐ 북마크 <span class="count" id="tabCountBookmarked">0</span></button>
    </nav>

    <section class="batch-bar" id="batchBar">
      <div class="batch-info">
        <div class="batch-title">⚡ 기프티콘 초고속 연속 응모 모드</div>
        <div class="batch-sub">미참여 기프티콘·설문 이벤트를 한 번에 5개씩 새 탭으로 열어줍니다. Chrome 자동입력 확장프로그램과 함께 쓰면 내 정보가 자동 기입됩니다!</div>
      </div>
      <div class="batch-actions">
        <button class="primary-btn" id="openBatchBtn">🚀 미참여 5개 연속 열기</button>
        <button class="icon-btn" id="openBatch3Btn">3개만 열기</button>
      </div>
    </section>

    <section class="controls">
      <div class="search-row">
        <div class="search-wrap">
          <span class="search-icon">🔍</span>
          <input type="search" id="searchInput" placeholder="기프티콘, 스타벅스, 네이버페이, 설문, 퀴즈, 무료 등 검색..." />
        </div>
        <select class="select-control" id="sortSelect" aria-label="정렬 기준">
          <option value="bargain">초특가·인기순</option>
          <option value="latest">최신순</option>
          <option value="score">쌀먹 점수순</option>
          <option value="popular">추천·댓글순</option>
        </select>
        <button class="toggle-pill" id="hideDoneBtn">✅ 완료 숨기기</button>
      </div>

      <div class="chip-row" id="categoryChips"></div>
      <div class="chip-row" id="sourceChips"></div>
    </section>

    <section class="cards-grid" id="cardsGrid"></section>

    <footer>
      GitHub Actions로 30분마다 자동 수집 및 업데이트됩니다 · Chrome 자동입력 도우미(extension/)와 함께 사용하면 응모 속도가 5배 빨라집니다.
    </footer>
  </main>

  <div class="modal-backdrop" id="statusModal">
    <div class="modal" role="dialog" aria-modal="true" aria-labelledby="modalTitle">
      <div class="modal-header">
        <h2 id="modalTitle" style="font-size:16px;font-weight:800;">📡 커뮤니티 수집 상태</h2>
        <button class="icon-btn" id="closeModalBtn">닫기</button>
      </div>
      <div class="source-list" id="sourceStatusList"></div>
    </div>
  </div>

  <div class="toast" id="toast"></div>

  <script id="radar-data" type="application/json">${embeddedData}</script>
  <script>
    (function () {
      const DATA = JSON.parse(document.getElementById('radar-data').textContent);
      const DONE_KEY = 'ssalmeok_done_v1';
      const STAR_KEY = 'ssalmeok_star_v1';
      const THEME_KEY = 'ssalmeok_theme_v1';

      const loadSet = (key) => {
        try { return new Set(JSON.parse(localStorage.getItem(key) || '[]')); }
        catch { return new Set(); }
      };
      const saveSet = (key, set) => {
        try { localStorage.setItem(key, JSON.stringify([...set].slice(-500))); } catch {}
      };

      const state = {
        tab: 'tech',
        category: 'all',
        source: 'all',
        search: '',
        sort: 'bargain',
        hideDone: false,
        done: loadSet(DONE_KEY),
        stars: loadSet(STAR_KEY),
      };

      let toastTimer;
      function showToast(msg) {
        const el = document.getElementById('toast');
        el.textContent = msg;
        el.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
      }

      // Theme init
      const savedTheme = localStorage.getItem(THEME_KEY);
      if (savedTheme) {
        document.documentElement.setAttribute('data-theme', savedTheme);
      } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
        document.documentElement.setAttribute('data-theme', 'light');
      }

      document.getElementById('themeToggleBtn').addEventListener('click', () => {
        const cur = document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
        const next = cur === 'light' ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', next);
        localStorage.setItem(THEME_KEY, next);
      });

      const esc = (str = '') =>
        String(str)
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;')
          .replace(/'/g, '&#39;');

      const relTime = (iso) => {
        const diffSec = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
        if (diffSec < 60) return '방금 전';
        const mins = Math.floor(diffSec / 60);
        if (mins < 60) return mins + '분 전';
        const hrs = Math.floor(mins / 60);
        if (hrs < 24) return hrs + '시간 전';
        return Math.floor(hrs / 24) + '일 전';
      };

      const isNewItem = (item) => {
        const newMs = (DATA.newBadgeMinutes || 120) * 60 * 1000;
        const firstSeen = new Date(item.firstSeenAt || item.publishedAt).getTime();
        const published = new Date(item.publishedAt).getTime();
        return (Date.now() - firstSeen <= newMs) && (Date.now() - published <= 12 * 3600 * 1000);
      };

      const CATEGORIES = [
        { key: 'all', label: '전체 카테고리' },
        { key: 'tech', label: '💻 IT·전자기기' },
        { key: 'gifticon', label: '☕ 기프티콘·응모' },
        { key: 'free', label: '🆓 0원·무료' },
        { key: 'point', label: '🎁 포인트·지급' },
        { key: 'quiz', label: '🪙 앱테크·퀴즈' },
        { key: 'coupon', label: '🎟️ 쿠폰·혜택' },
        { key: 'hotdeal', label: '🔥 일반 핫딜' },
      ];

      function renderChips() {
        const catEl = document.getElementById('categoryChips');
        catEl.innerHTML = CATEGORIES.map((c) =>
          '<button class="chip ' + (state.category === c.key ? 'active' : '') + '" data-cat="' + c.key + '">' + esc(c.label) + '</button>'
        ).join('');

        const srcEl = document.getElementById('sourceChips');
        const sources = [{ id: 'all', shortName: '전체 사이트' }, ...DATA.sources.map((s) => ({ id: s.id, shortName: s.shortName }))];
        srcEl.innerHTML = sources.map((s) =>
          '<button class="chip ' + (state.source === s.id ? 'active' : '') + '" data-src="' + esc(s.id) + '">' + esc(s.shortName) + '</button>'
        ).join('');
      }

      function updateStats() {
        const items = DATA.items || [];
        const techHotCount = items.filter((i) => i.isHotTechDeal).length;
        const gifticonCount = items.filter((i) => i.isGifticon).length;
        const ssalmeokCount = items.filter((i) => i.isSsalmeok).length;
        const newCount = items.filter((i) => isNewItem(i)).length;
        const starCount = items.filter((i) => state.stars.has(i.id)).length;

        document.getElementById('statTechHot').textContent = techHotCount;
        document.getElementById('statGifticon').textContent = gifticonCount;
        document.getElementById('statSsalmeok').textContent = ssalmeokCount;
        document.getElementById('statNew').textContent = newCount;

        document.getElementById('tabCountTech').textContent = techHotCount;
        document.getElementById('tabCountSsalmeok').textContent = ssalmeokCount;
        document.getElementById('tabCountGifticon').textContent = gifticonCount;
        document.getElementById('tabCountNew').textContent = newCount;
        document.getElementById('tabCountAll').textContent = items.length;
        document.getElementById('tabCountBookmarked').textContent = starCount;

        document.getElementById('batchBar').classList.toggle('show', state.tab === 'gifticon');
      }

      function getFilteredItems() {
        const q = state.search.trim().toLowerCase();
        let list = (DATA.items || []).filter((item) => {
          if (state.tab === 'tech' && !item.isHotTechDeal) return false;
          if (state.tab === 'ssalmeok' && !item.isSsalmeok) return false;
          if (state.tab === 'gifticon' && !item.isGifticon) return false;
          if (state.tab === 'new' && !isNewItem(item)) return false;
          if (state.tab === 'bookmarked' && !state.stars.has(item.id)) return false;
          if (state.hideDone && state.done.has(item.id)) return false;
          if (state.source !== 'all' && item.sourceId !== state.source) return false;
          if (state.category !== 'all') {
            const hasCat = item.primaryCategory === state.category || (item.tags || []).some((t) => t.key === state.category);
            if (!hasCat) return false;
          }
          if (q) {
            const hay = (item.title + ' ' + (item.snippet || '') + ' ' + item.sourceName + ' ' + (item.quickAnswer || '')).toLowerCase();
            if (!hay.includes(q)) return false;
          }
          return true;
        });

        list.sort((a, b) => {
          if (state.sort === 'bargain') {
            const scoreB = (b.bargainScore || 0) + (b.isSsalmeok ? Math.round((b.ssalmeokScore || 0) * 0.4) : 0);
            const scoreA = (a.bargainScore || 0) + (a.isSsalmeok ? Math.round((a.ssalmeokScore || 0) * 0.4) : 0);
            if (scoreB !== scoreA) return scoreB - scoreA;
          } else if (state.sort === 'score') {
            if (b.ssalmeokScore !== a.ssalmeokScore) return b.ssalmeokScore - a.ssalmeokScore;
          } else if (state.sort === 'popular') {
            const popB = (b.likes || 0) * 3 + (b.comments || 0);
            const popA = (a.likes || 0) * 3 + (a.comments || 0);
            if (popB !== popA) return popB - popA;
          }
          return new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime();
        });

        return list;
      }

      function openBatchGifticons(limit) {
        const candidates = (DATA.items || []).filter((it) => it.isGifticon && !it.isEnded && !state.done.has(it.id));
        // Prefer items that already have a direct entry form URL
        candidates.sort((a, b) => (b.entryUrl ? 1 : 0) - (a.entryUrl ? 1 : 0));
        const picked = candidates.slice(0, limit);
        if (!picked.length) {
          showToast('미참여 기프티콘 이벤트가 모두 완료되었습니다! 🎉');
          return;
        }
        let opened = 0;
        for (const it of picked) {
          const target = it.entryUrl || it.url;
          const win = window.open(target, '_blank', 'noopener,noreferrer');
          if (win) opened++;
          state.done.add(it.id);
        }
        saveSet(DONE_KEY, state.done);
        updateStats();
        renderCards();
        if (opened < picked.length) {
          showToast('팝업 차단 해제 후 다시 누르면 ' + picked.length + '개가 한 번에 열립니다!');
        } else {
          showToast('🚀 기프티콘 이벤트 ' + opened + '개 오픈 완료! (참여 체크됨)');
        }
      }

      function renderCards() {
        const grid = document.getElementById('cardsGrid');
        const list = getFilteredItems();

        if (!list.length) {
          grid.innerHTML =
            '<div class="empty-state">' +
              '<div class="emoji">🌾</div>' +
              '<div style="font-weight:700;margin-bottom:4px;">조건에 맞는 이벤트가 없습니다</div>' +
              '<div style="font-size:13px;">검색어나 필터를 초기화하거나 다른 탭을 확인해 보세요.</div>' +
            '</div>';
          return;
        }

        grid.innerHTML = list.map((item) => {
          const done = state.done.has(item.id);
          const star = state.stars.has(item.id);
          const isNew = isNewItem(item);
          const isHot = item.isSsalmeok && item.ssalmeokScore >= 58;

          const cardClasses = ['card'];
          if (item.isHotTechDeal) cardClasses.push('tech-hot-card');
          else if (item.isGifticon) cardClasses.push('gifticon-card');
          else if (isHot) cardClasses.push('ssalmeok-hot');
          if (done) cardClasses.push('is-done');
          if (item.isEnded) cardClasses.push('is-ended');

          const metaBits = ['<span>🕒 ' + esc(relTime(item.publishedAt)) + '</span>'];
          if (item.likes > 0) metaBits.push('<span>👍 ' + item.likes + '</span>');
          if (item.comments > 0) metaBits.push('<span>💬 ' + item.comments + '</span>');
          if (item.isHotTechDeal) metaBits.push('<span>🔥 특가 ' + item.bargainScore + '점</span>');
          else if (item.isSsalmeok) metaBits.push('<span>⚡ ' + item.ssalmeokScore + '점</span>');

          const reasonBadges = (item.bargainReasons || []).slice(0, 2)
            .map((r) => '<span class="badge badge-reason">' + esc(r) + '</span>')
            .join('');

          const alsoOnBadge = (item.alsoOn || []).length
            ? '<span class="badge badge-cat">+' + esc(item.alsoOn.map((a) => a.sourceShort).join(', ')) + '</span>'
            : '';

          const answerHtml = item.quickAnswer
            ? '<div class="answer-row">' +
                '<div class="answer-box">💡 정답: ' + esc(item.quickAnswer) + '</div>' +
                '<button class="copy-ans-btn" data-action="copy-ans" data-ans="' + esc(item.quickAnswer) + '">📋 복사</button>' +
              '</div>'
            : '';

          return (
            '<article class="' + cardClasses.join(' ') + '" data-id="' + esc(item.id) + '">' +
              '<div class="card-badges">' +
                '<span class="badge badge-source" style="background:' + esc(item.sourceColor || '#3b82f6') + '">' + esc(item.sourceShort) + '</span>' +
                alsoOnBadge +
                '<span class="badge badge-cat">' + esc(item.primaryCategoryEmoji + ' ' + item.primaryCategoryLabel) + '</span>' +
                (isNew ? '<span class="badge badge-new">NEW</span>' : '') +
                (item.priceText ? '<span class="badge badge-price">🏷️ ' + esc(item.priceText) + '</span>' : '') +
                reasonBadges +
                (item.formLabel && !reasonBadges ? '<span class="badge badge-form">⚡ ' + esc(item.formLabel) + '</span>' : '') +
                (item.deadline ? '<span class="badge badge-deadline">⏰ ' + esc(item.deadline) + '</span>' : '') +
                (item.isEnded ? '<span class="badge badge-ended">종료/품절</span>' : '') +
              '</div>' +
              '<div class="card-body">' +
                '<div class="card-main">' +
                  '<a class="card-title" href="' + esc(item.url) + '" target="_blank" rel="noopener noreferrer">' + esc(item.title) + '</a>' +
                  answerHtml +
                  (item.snippet ? '<p class="card-snippet">' + esc(item.snippet) + '</p>' : '') +
                '</div>' +
                (item.thumbnail ? '<img class="card-thumb" src="' + esc(item.thumbnail) + '" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.style.display=\\\'none\\\'" />' : '') +
              '</div>' +
              '<div class="card-footer">' +
                '<div class="meta-left">' + metaBits.join('') + '</div>' +
                '<div class="card-actions">' +
                  '<button class="mini-btn ' + (done ? 'done-active' : '') + '" data-action="done" data-id="' + esc(item.id) + '">' + (done ? '✅ 완료됨' : '체크') + '</button>' +
                  '<button class="mini-btn ' + (star ? 'star-active' : '') + '" data-action="star" data-id="' + esc(item.id) + '" aria-label="북마크">' + (star ? '★' : '☆') + '</button>' +
                  (item.entryUrl
                    ? '<a class="mini-btn entry-cta" href="' + esc(item.entryUrl) + '" target="_blank" rel="noopener noreferrer" data-action="mark-entry" data-id="' + esc(item.id) + '">' + esc(item.entryCta || '🚀 바로 가기') + '</a>'
                    : '') +
                  '<a class="mini-btn" href="' + esc(item.url) + '" target="_blank" rel="noopener noreferrer">원문 ↗</a>' +
                '</div>' +
              '</div>' +
            '</article>'
          );
        }).join('');
      }

      function renderSourceModal() {
        const listEl = document.getElementById('sourceStatusList');
        listEl.innerHTML = (DATA.sources || []).map((s) => (
          '<div class="source-item">' +
            '<div>' +
              '<div style="font-weight:700;">' + esc(s.name) + '</div>' +
              '<div style="font-size:11.5px;color:var(--text-muted);">' +
                (s.ok ? ('수집 ' + s.kept + '건 · ' + s.durationMs + 'ms') : ('오류: ' + esc(s.error || '알 수 없음'))) +
              '</div>' +
            '</div>' +
            '<span class="' + (s.ok ? 'status-ok' : 'status-err') + '">' + (s.ok ? '● 정상' : '● 실패') + '</span>' +
          '</div>'
        )).join('');
      }

      // Event bindings
      document.getElementById('mainTabs').addEventListener('click', (e) => {
        const btn = e.target.closest('.tab-btn');
        if (!btn) return;
        state.tab = btn.dataset.tab;
        document.querySelectorAll('.tab-btn').forEach((b) => b.classList.toggle('active', b === btn));
        updateStats();
        renderCards();
      });

      document.getElementById('openBatchBtn').addEventListener('click', () => openBatchGifticons(5));
      document.getElementById('openBatch3Btn').addEventListener('click', () => openBatchGifticons(3));

      document.getElementById('categoryChips').addEventListener('click', (e) => {
        const btn = e.target.closest('.chip');
        if (!btn) return;
        state.category = btn.dataset.cat;
        renderChips();
        renderCards();
      });

      document.getElementById('sourceChips').addEventListener('click', (e) => {
        const btn = e.target.closest('.chip');
        if (!btn) return;
        state.source = btn.dataset.src;
        renderChips();
        renderCards();
      });

      document.getElementById('searchInput').addEventListener('input', (e) => {
        state.search = e.target.value;
        renderCards();
      });

      document.getElementById('sortSelect').addEventListener('change', (e) => {
        state.sort = e.target.value;
        renderCards();
      });

      document.getElementById('hideDoneBtn').addEventListener('click', (e) => {
        state.hideDone = !state.hideDone;
        e.currentTarget.classList.toggle('active', state.hideDone);
        renderCards();
      });

      document.getElementById('cardsGrid').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-action]');
        if (!btn) return;
        const action = btn.dataset.action;
        const id = btn.dataset.id;

        if (action === 'copy-ans') {
          const ans = btn.dataset.ans || '';
          navigator.clipboard?.writeText(ans).then(() => showToast('📋 정답 "' + ans + '" 복사 완료!')).catch(() => showToast('정답: ' + ans));
          return;
        }
        if (action === 'done') {
          if (state.done.has(id)) state.done.delete(id); else state.done.add(id);
          saveSet(DONE_KEY, state.done);
          updateStats();
          renderCards();
        } else if (action === 'star') {
          if (state.stars.has(id)) state.stars.delete(id); else state.stars.add(id);
          saveSet(STAR_KEY, state.stars);
          updateStats();
          renderCards();
        } else if (action === 'mark-entry') {
          state.done.add(id);
          saveSet(DONE_KEY, state.done);
          updateStats();
          renderCards();
        }
      });

      const modal = document.getElementById('statusModal');
      document.getElementById('sourceStatusBtn').addEventListener('click', () => modal.classList.add('open'));
      document.getElementById('closeModalBtn').addEventListener('click', () => modal.classList.remove('open'));
      modal.addEventListener('click', (e) => { if (e.target === modal) modal.classList.remove('open'); });

      // Browser desktop notification toggle + live polling
      const NOTIFY_KEY = 'ssalmeok_browser_notify_v1';
      const notifyBtn = document.getElementById('notifyToggleBtn');
      const seenIds = new Set((DATA.items || []).map((i) => i.id));
      let notifyOn = localStorage.getItem(NOTIFY_KEY) === '1' && ('Notification' in window) && Notification.permission === 'granted';

      function syncNotifyBtn() {
        notifyBtn.textContent = notifyOn ? '🔔 알람 ON' : '🔔 알람';
        notifyBtn.style.borderColor = notifyOn ? 'var(--green)' : '';
        notifyBtn.style.color = notifyOn ? 'var(--green)' : '';
      }
      syncNotifyBtn();

      notifyBtn.addEventListener('click', async () => {
        if (!('Notification' in window)) {
          showToast('이 브라우저는 데스크톱 알림을 지원하지 않습니다.');
          return;
        }
        if (notifyOn) {
          notifyOn = false;
          localStorage.setItem(NOTIFY_KEY, '0');
          syncNotifyBtn();
          showToast('브라우저 알림을 껐습니다.');
          return;
        }
        const perm = await Notification.requestPermission();
        if (perm === 'granted') {
          notifyOn = true;
          localStorage.setItem(NOTIFY_KEY, '1');
          syncNotifyBtn();
          showToast('🔔 브라우저 알림 ON! 새 IT 초특가·기프티콘이 뜨면 알려드려요.');
          new Notification('🌾 쌀먹 레이더 알림이 켜졌습니다', {
            body: '새 IT 초특가·기프티콘이 감지되면 이 브라우저로 바로 알려드립니다.',
          });
        } else {
          showToast('브라우저 알림 권한이 거부되어 있습니다. 주소창 설정에서 허용해 주세요.');
        }
      });

      if (location.protocol.startsWith('http')) {
        setInterval(async () => {
          try {
            const res = await fetch('./data.json?t=' + Date.now(), { cache: 'no-store' });
            if (!res.ok) return;
            const latest = await res.json();
            if (latest.updatedAt && latest.updatedAt !== DATA.updatedAt) {
              document.getElementById('updateBanner').classList.add('show');
              if (notifyOn && 'Notification' in window && Notification.permission === 'granted') {
                const freshWorthy = (latest.items || []).filter(
                  (it) => !seenIds.has(it.id) && !it.isEnded && (it.isHotTechDeal || it.isGifticon)
                );
                for (const it of freshWorthy.slice(0, 3)) {
                  seenIds.add(it.id);
                  const n = new Notification((it.isHotTechDeal ? '💻 IT 초특가: ' : '☕ 기프티콘: ') + it.title, {
                    body: [it.priceText, ...(it.bargainReasons || [])].filter(Boolean).join(' · ') || it.sourceName,
                  });
                  n.onclick = () => window.open(it.entryUrl || it.url, '_blank', 'noopener,noreferrer');
                }
              }
            }
          } catch {}
        }, 5 * 60 * 1000);
      }

      renderChips();
      updateStats();
      renderCards();
      renderSourceModal();
    })();
  </script>
</body>
</html>
`;
}
