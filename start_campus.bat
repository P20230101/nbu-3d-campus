@echo off
chcp 65001 >nul
cd /d "%~dp0"
python -B run_local.py %*
if errorlevel 1 (
  echo [TIP] Requires Python 3.10+ for local offline playback, or play online directly via GitHub Pages!
  pause
)
