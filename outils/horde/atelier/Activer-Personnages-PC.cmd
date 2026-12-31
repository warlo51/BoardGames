@echo off
setlocal
set "IL_ROOT=%LOCALAPPDATA%\IllustrationLab"
if not exist "%IL_ROOT%\node.exe" goto absent
cd /d "%IL_ROOT%" || goto absent
"%IL_ROOT%\node.exe" "%~dp0activer-personnages.mjs"
pause
exit /b
:absent
echo Agent IllustrationLab absent. Utilise le compte Windows habituel.
pause
