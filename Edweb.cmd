@echo off
rem Edweb: abre o servidor local deste projeto e o navegador. Feche esta janela para parar.
cd /d "%~dp0"
title Edweb - %~dp0
call npm run dev -- --open
if errorlevel 1 pause
