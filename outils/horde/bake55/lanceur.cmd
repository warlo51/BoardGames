@echo off
setlocal
set "IL_ROOT=%LOCALAPPDATA%\IllustrationLab"
if not exist "%IL_ROOT%\node.exe" goto absent
cd /d "%IL_ROOT%" || goto absent
"%IL_ROOT%\node.exe" "%~dp0..\BoardGames-55\outils\horde\bake55\activer.mjs" %1
if errorlevel 1 goto echec
echo Termine.
pause
exit /b 0
:absent
echo Agent IllustrationLab absent. Utilise ton compte Windows habituel.
:echec
echo Garde le message ci-dessus pour le diagnostic.
pause
exit /b 1
