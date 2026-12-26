@echo off
setlocal
if not exist "%~dp0ai-office.exe" goto source
if "%~1"=="" (
    "%~dp0ai-office.exe" --choose --open
) else (
    "%~dp0ai-office.exe" --project "%~f1" --open
)
goto end

:source
if "%~1"=="" (
    python -B -X utf8 "%~dp0team_dashboard.py" --choose --open
) else (
    python -B -X utf8 "%~dp0team_dashboard.py" --project "%~f1" --open
)
:end
if errorlevel 1 pause
