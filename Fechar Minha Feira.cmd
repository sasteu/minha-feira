@echo off
chcp 65001 >nul
cd /d "%~dp0"
".venv-ocr\Scripts\python.exe" scripts\manual_server.py --stop
