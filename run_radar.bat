@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo 🌾 쌀먹 레이더 최신 이벤트 수집 중...
node src\update.mjs
if %ERRORLEVEL% EQU 0 (
  echo.
  echo ✅ 대시보드를 브라우저로 엽니다...
  start "" "%~dp0docs\index.html"
) else (
  echo ❌ 수집 중 오류가 발생했습니다. Node.js 설치를 확인하세요.
  pause
)
