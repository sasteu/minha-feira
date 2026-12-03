@echo off
setlocal
cd /d "%~dp0"
if not exist ".venv-ocr\Scripts\python.exe" (
  python -m venv .venv-ocr
  if errorlevel 1 goto failure
)
".venv-ocr\Scripts\python.exe" -c "import rapidocr, onnxruntime, PIL" >nul 2>&1
if errorlevel 1 (
  ".venv-ocr\Scripts\python.exe" -m pip install -r scripts\max_ocr\requirements.txt
  if errorlevel 1 goto failure
)
".venv-ocr\Scripts\python.exe" scripts\max_ocr\updater.py --local --once
if errorlevel 1 goto failure
echo.
echo Ofertas enviadas diretamente para o servidor local.
echo A leitura automatica dispensa importacao e confirmacao de produtos.
pause
exit /b 0
:failure
echo Nao foi possivel concluir a leitura. Confira a mensagem acima.
pause
exit /b 1
