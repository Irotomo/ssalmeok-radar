import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { runUpdate } from './update.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DOCS_DIR = path.resolve(__dirname, '..', 'docs');
const PORT = Number(process.env.PORT || 4173);
const INTERVAL_MIN = Math.max(1, Number(process.env.INTERVAL_MIN || 5));

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
};

const server = http.createServer(async (req, res) => {
  const reqPath = (req.url || '/').split('?')[0];
  const filePath = path.join(DOCS_DIR, reqPath === '/' ? 'index.html' : path.basename(reqPath));
  try {
    const data = await fs.readFile(filePath);
    const ext = path.extname(filePath);
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(data);
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not Found');
  }
});

let running = false;
async function safeRun() {
  if (running) return;
  running = true;
  try {
    await runUpdate();
  } catch (err) {
    console.error('⚠️ 주기 수집 오류:', err.message);
  } finally {
    running = false;
  }
}

await safeRun();

server.listen(PORT, '127.0.0.1', () => {
  console.log(`\n🚀 로컬 쌀먹 레이더 실행 중: http://127.0.0.1:${PORT}`);
  console.log(`⏱️  ${INTERVAL_MIN}분마다 자동 갱신됩니다. (브라우저 상단 '🔔 알람'을 켜면 새 딜이 뜰 때 PC 알림이 옵니다!)`);
  console.log('   종료하려면 Ctrl+C를 누르세요.\n');
});

setInterval(safeRun, INTERVAL_MIN * 60 * 1000);
