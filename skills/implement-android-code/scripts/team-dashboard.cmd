@echo off
setlocal
if "%~1"=="" (
    python -B -X utf8 "%~dp0team_dashboard.py" --choose --open
) else (
    python -B -X utf8 "%~dp0team_dashboard.py" --project "%~f1" --open
)
if errorlevel 1 pause
