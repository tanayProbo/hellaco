@echo off
REM Hellaco CLI wrapper - delegates to the installed script in .venv
"%~dp0.venv\Scripts\hellaco.exe" %*
