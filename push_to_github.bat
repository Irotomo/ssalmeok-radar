@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo ========================================================
echo   🌾 쌀먹 레이더 -> GitHub 자동 푸시 및 Pages 설정 열기
echo ========================================================
echo.
echo GitHub 로그인 창이 뜨면 승인해 주세요...
git push -u origin main
if %ERRORLEVEL% EQU 0 (
  echo.
  echo ✅ 푸시 성공! GitHub Pages 설정 페이지를 엽니다...
  echo    Branch: main / 폴더: /docs 선택 후 Save 클릭하세요!
  echo    최종 주소: https://irotomo.github.io/ssalmeok-radar/
  start "" "https://github.com/Irotomo/ssalmeok-radar/settings/pages"
) else (
  echo.
  echo ❌ 푸시에 실패했습니다. 위 오류 메시지를 확인해 주세요.
)
echo.
pause
