@echo off
chcp 65001 >nul
title Minha Feira - Servidor
cd /d "%~dp0"
".venv-ocr\Scripts\python.exe" scripts\manual_server.py
if errorlevel 1 pause
