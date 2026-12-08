@echo off
setlocal EnableExtensions
chcp 65001 >nul
cd /d "%~dp0"
set "PYTHONIOENCODING=utf-8"
set "PYTHONUTF8=1"
set "PYTHONPATH=%~dp0;%~dp0backend"
:: ==============================================================================
:: FnBOps - Zero-Prerequisite 1-Click Launcher for Windows (Store PC / POS)
:: Double-click this file to auto-bootstrap Python, dependencies, .env & start.
:: ==============================================================================

title FnBOps WFM - Open-Source Workforce OS

echo ======================================================================
echo    FnBOps / WFM - Open-Source Workforce OS (Windows 1-Click)
echo ======================================================================
echo [*] Thu muc: %~dp0
echo.

:: 1. Discover Python >= 3.11 (portable python_runtime -> runtime -> py -> PATH)
set "PYTHON_BIN="
set "USE_VENV=1"

if exist "%~dp0python_runtime\python.exe" (
    "%~dp0python_runtime\python.exe" -c "import sys; raise SystemExit(0 if sys.version_info >= (3, 11) else 1)" >nul 2>nul
    if not errorlevel 1 (
        set "PYTHON_BIN=%~dp0python_runtime\python.exe"
        set "USE_VENV=0"
        echo [*] Su dung Python Portable: python_runtime\python.exe
    )
)

if "%PYTHON_BIN%"=="" if exist "%~dp0runtime\python.exe" (
    "%~dp0runtime\python.exe" -c "import sys; raise SystemExit(0 if sys.version_info >= (3, 11) else 1)" >nul 2>nul
    if not errorlevel 1 (
        set "PYTHON_BIN=%~dp0runtime\python.exe"
        set "USE_VENV=0"
        echo [*] Su dung Python Portable: runtime\python.exe
    )
)

if "%PYTHON_BIN%"=="" (
    for %%V in (-3.13 -3.12 -3.11 -3) do (
        if "%PYTHON_BIN%"=="" (
            py %%V -c "import sys; raise SystemExit(0 if sys.version_info >= (3, 11) else 1)" >nul 2>nul
            if not errorlevel 1 (
                for /f "usebackq delims=" %%P in (`py %%V -c "import sys; print(sys.executable)" 2^>nul`) do (
                    if "%PYTHON_BIN%"=="" set "PYTHON_BIN=%%P"
                )
            )
        )
    )
)

if "%PYTHON_BIN%"=="" (
    where python >nul 2>nul
    if not errorlevel 1 (
        python -c "import sys; raise SystemExit(0 if sys.version_info >= (3, 11) else 1)" >nul 2>nul
        if not errorlevel 1 (
            for /f "usebackq delims=" %%P in (`python -c "import sys; print(sys.executable)" 2^>nul`) do (
                if "%PYTHON_BIN%"=="" set "PYTHON_BIN=%%P"
            )
        )
    )
)

if not "%PYTHON_BIN%"=="" goto :python_ready

:: 1b. Zero-Prerequisite Fallback: Download official Python 3.12.10 Embeddable locally
echo [*] Khong tim thay Python ^>= 3.11 tren may. Dang tu dong tai Python 3.12 Portable vao python_runtime\ ...
if not exist "%~dp0python_runtime" mkdir "%~dp0python_runtime"

set "PY_EMBED_URL=https://www.python.org/ftp/python/3.12.10/python-3.12.10-embed-amd64.zip"
if /i "%PROCESSOR_ARCHITECTURE%"=="ARM64" set "PY_EMBED_URL=https://www.python.org/ftp/python/3.12.10/python-3.12.10-embed-arm64.zip"
set "PY_EMBED_ZIP=%~dp0python_runtime\python_embed.zip"
set "GET_PIP_PY=%~dp0python_runtime\get-pip.py"

where curl.exe >nul 2>nul
if not errorlevel 1 (
    curl.exe -fsSL "%PY_EMBED_URL%" -o "%PY_EMBED_ZIP%"
) else (
    powershell -NoProfile -Command "Invoke-WebRequest -UseBasicParsing -Uri '%PY_EMBED_URL%' -OutFile '%PY_EMBED_ZIP%'"
)
if errorlevel 1 goto :python_missing_fail
if not exist "%PY_EMBED_ZIP%" goto :python_missing_fail

where tar.exe >nul 2>nul
if not errorlevel 1 (
    tar.exe -xf "%PY_EMBED_ZIP%" -C "%~dp0python_runtime"
) else (
    powershell -NoProfile -Command "Expand-Archive -Path '%PY_EMBED_ZIP%' -DestinationPath '%~dp0python_runtime' -Force"
)
if errorlevel 1 goto :python_missing_fail
if not exist "%~dp0python_runtime\python.exe" goto :python_missing_fail

:: Enable site-packages & app import roots inside Windows Embeddable Python
(
    echo python312.zip
    echo .
    echo ..
    echo ..\backend
    echo Lib\site-packages
    echo import site
) > "%~dp0python_runtime\python312._pth"

where curl.exe >nul 2>nul
if not errorlevel 1 (
    curl.exe -fsSL "https://bootstrap.pypa.io/get-pip.py" -o "%GET_PIP_PY%"
) else (
    powershell -NoProfile -Command "Invoke-WebRequest -UseBasicParsing -Uri 'https://bootstrap.pypa.io/get-pip.py' -OutFile '%GET_PIP_PY%'"
)
if errorlevel 1 goto :python_missing_fail

"%~dp0python_runtime\python.exe" "%GET_PIP_PY%" --no-warn-script-location
if errorlevel 1 goto :python_missing_fail

del /q "%PY_EMBED_ZIP%" >nul 2>nul
del /q "%GET_PIP_PY%" >nul 2>nul

set "PYTHON_BIN=%~dp0python_runtime\python.exe"
set "USE_VENV=0"
echo [*] Da cai dat xong Python 3.12.10 Portable tai python_runtime\
goto :python_ready

:python_missing_fail
echo.
echo [LOI] Khong tim thay Python ^>= 3.11 va khong the tu dong tai ban Portable.
echo Cach khac phuc:
echo   1. Kiem tra ket noi Internet va chay lai run_windows.bat
echo   2. Hoac cai Python 3.12 thu cong tu: https://www.python.org/downloads/windows/
echo      - Nho tich chon "Add Python to PATH"
echo.
if not "%FNBOPS_NO_PAUSE%"=="1" pause
exit /b 1

:python_ready
if "%USE_VENV%"=="0" goto :deps_check

set "NEED_NEW_VENV=0"
if not exist "%~dp0.venv\Scripts\python.exe" set "NEED_NEW_VENV=1"
if "%NEED_NEW_VENV%"=="0" (
    "%~dp0.venv\Scripts\python.exe" -c "import sys; raise SystemExit(0 if sys.version_info >= (3, 11) else 1)" >nul 2>nul
    if errorlevel 1 set "NEED_NEW_VENV=1"
)
if "%NEED_NEW_VENV%"=="1" (
    echo [*] Dang khoi tao moi truong Python ao .venv...
    if exist "%~dp0.venv" rmdir /s /q "%~dp0.venv"
    "%PYTHON_BIN%" -m venv "%~dp0.venv"
    if errorlevel 1 (
        echo [LOI] Khong the tao .venv. Hay kiem tra quyen ghi thu muc hoac ban cai Python.
        if not "%FNBOPS_NO_PAUSE%"=="1" pause
        exit /b 1
    )
)
set "PYTHON_BIN=%~dp0.venv\Scripts\python.exe"

:deps_check
:: 2. Install dependencies if any core package is missing
"%PYTHON_BIN%" -c "import fastapi, uvicorn, pydantic, jwt, openpyxl, reportlab, PIL" >nul 2>nul
if not errorlevel 1 goto :prep_runtime

echo [*] Dang cai dat cac thu vien can thiet tu requirements.txt - lan dau mat 1-2 phut...
"%PYTHON_BIN%" -m pip install --upgrade pip setuptools wheel --no-warn-script-location
if errorlevel 1 (
    echo [LOI] Khong the cap nhat pip/setuptools. Kiem tra Internet va thu lai.
    if not "%FNBOPS_NO_PAUSE%"=="1" pause
    exit /b 1
)
set "PIP_EXTRA_FLAGS="
if "%USE_VENV%"=="0" set "PIP_EXTRA_FLAGS=--no-build-isolation"
if exist "%~dp0requirements.txt" (
    "%PYTHON_BIN%" -m pip install --prefer-binary %PIP_EXTRA_FLAGS% --no-warn-script-location -r "%~dp0requirements.txt"
) else if exist "%~dp0backend\requirements.txt" (
    "%PYTHON_BIN%" -m pip install --prefer-binary %PIP_EXTRA_FLAGS% --no-warn-script-location -r "%~dp0backend\requirements.txt"
) else (
    echo [LOI] Khong tim thay requirements.txt!
    if not "%FNBOPS_NO_PAUSE%"=="1" pause
    exit /b 1
)
if errorlevel 1 (
    echo [LOI] Cai dat thu vien that bai. Kiem tra log phia tren.
    if not "%FNBOPS_NO_PAUSE%"=="1" pause
    exit /b 1
)

:prep_runtime
:: 3. Prepare data directories & environment
if not exist "%~dp0data\logs" mkdir "%~dp0data\logs"
if not exist "%~dp0data\backups" mkdir "%~dp0data\backups"
if not exist "%~dp0data\outbox\pdf" mkdir "%~dp0data\outbox\pdf"

if not exist "%~dp0.env" (
    if exist "%~dp0.env.example" (
        echo [*] Khoi tao .env tu .env.example - JWT_SECRET_KEY ngau nhien se tu dong duoc sinh...
        copy "%~dp0.env.example" "%~dp0.env" >nul
    )
)

if "%FASTAPI_PORT%"=="" set "FASTAPI_PORT=8100"
set "ON_PREMISE_MODE=true"
if not "%TZ%"=="" (
    echo %TZ% | findstr "/" >nul && set "TZ="
)

set "LAN_IP=127.0.0.1"
for /f "usebackq delims=" %%I in (`powershell -NoProfile -Command "$ip=(Get-NetIPAddress -AddressFamily IPv4 -ErrorAction SilentlyContinue | Where-Object { $_.IPAddress -notlike '127.*' -and $_.IPAddress -notlike '169.254.*' -and $_.InterfaceAlias -notlike '*Tailscale*' -and $_.InterfaceAlias -notlike '*Loopback*' } | Sort-Object InterfaceMetric | Select-Object -First 1 -ExpandProperty IPAddress); if ($ip) { Write-Output $ip }" 2^>nul`) do (
    set "LAN_IP=%%I"
)

echo.
echo ----------------------------------------------------------------------
echo   Local URL  : http://localhost:%FASTAPI_PORT%
echo   Store LAN  : http://%LAN_IP%:%FASTAPI_PORT%  - Mo tren dien thoai nhan vien cung WiFi
echo   Firewall   : Neu Windows hoi quyen mang, chon Allow Private networks
echo   Tai khoan  : admin / PIN 1234  - Hay doi ma PIN ngay sau khi dang nhap!
echo ----------------------------------------------------------------------
echo.

if not "%FNBOPS_NO_BROWSER%"=="1" (
    start "" cmd /c "timeout /t 3 /nobreak >nul && start http://localhost:%FASTAPI_PORT%"
)

"%PYTHON_BIN%" -m uvicorn backend.main:app --host 0.0.0.0 --port %FASTAPI_PORT%

if errorlevel 1 (
    echo.
    echo [CANH BAO] Server bi dung bat ngo.
    if not "%FNBOPS_NO_PAUSE%"=="1" pause
    exit /b 1
)
