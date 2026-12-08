#!/usr/bin/env bash
set -euo pipefail
# ==============================================================================
# FnBOps - 1-Click Launcher for macOS (Store PC / Apple Silicon & Intel)
# Double-click this file (or run ./run_mac.command) to install & start FnBOps.
# ==============================================================================

DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$DIR"

NO_PAUSE="${FNBOPS_NO_PAUSE:-0}"
NO_BROWSER="${FNBOPS_NO_BROWSER:-0}"

pause_exit() {
    local code="${1:-1}"
    if [ "$NO_PAUSE" != "1" ]; then
        echo ""
        echo "Nhan phim bat ky de dong cua so..."
        read -r -n 1 || true
    fi
    exit "$code"
}

echo "======================================================================"
echo "   FnBOps / WFM — Open-Source F&B Workforce OS (macOS 1-Click)"
echo "======================================================================"
echo "[*] Thu muc: $DIR"

# 1. Discover Python >= 3.11 (supports Homebrew, python.org Framework & PATH)
PYTHON_SYS=""
CANDIDATES=(
    "/opt/homebrew/bin/python3.13"
    "/opt/homebrew/bin/python3.12"
    "/opt/homebrew/bin/python3.11"
    "/opt/homebrew/bin/python3"
    "/Library/Frameworks/Python.framework/Versions/3.13/bin/python3"
    "/Library/Frameworks/Python.framework/Versions/3.12/bin/python3"
    "/Library/Frameworks/Python.framework/Versions/3.11/bin/python3"
    "/usr/local/bin/python3.13"
    "/usr/local/bin/python3.12"
    "/usr/local/bin/python3.11"
    "/usr/local/bin/python3"
)
for bin_name in python3.13 python3.12 python3.11 python3; do
    if found="$(command -v "$bin_name" 2>/dev/null || true)" && [ -n "$found" ]; then
        CANDIDATES+=("$found")
    fi
done

for cand in "${CANDIDATES[@]}"; do
    if [ -x "$cand" ] && "$cand" -c 'import sys; raise SystemExit(0 if sys.version_info >= (3, 11) else 1)' 2>/dev/null; then
        PYTHON_SYS="$cand"
        break
    fi
done

if [ -z "$PYTHON_SYS" ]; then
    echo "[LOI] Khong tim thay Python 3.11 tro len tren may Mac nay."
    echo "      (macOS mac dinh thuong chi co Python 3.9 cu)."
    echo ""
    echo "Cach khac phuc (chon 1 trong 2):"
    echo "  1. Mo Terminal va chay: brew install python@3.12"
    echo "  2. Hoac tai bo cai macOS tai: https://www.python.org/downloads/macos/"
    pause_exit 1
fi

PY_VER="$("$PYTHON_SYS" -c 'import sys; print(f"{sys.version_info.major}.{sys.version_info.minor}.{sys.version_info.micro}")')"
echo "[*] Python >= 3.11: $PYTHON_SYS (v$PY_VER)"

# 2. Initialize or verify .venv (>= 3.11) & dependencies
VENV_DIR="$DIR/.venv"
if [ ! -x "$VENV_DIR/bin/python3" ] || ! "$VENV_DIR/bin/python3" -c 'import sys; raise SystemExit(0 if sys.version_info >= (3, 11) else 1)' 2>/dev/null; then
    echo "[*] Dang khoi tao moi truong Python ao (.venv)..."
    rm -rf "$VENV_DIR"
    "$PYTHON_SYS" -m venv "$VENV_DIR"
fi

if ! "$VENV_DIR/bin/python3" -c "import fastapi, uvicorn, pydantic, jwt, openpyxl, reportlab, PIL" 2>/dev/null; then
    echo "[*] Dang cai dat thu vien tu requirements.txt (lan dau co the mat 1-2 phut)..."
    "$VENV_DIR/bin/python3" -m pip install --upgrade pip || {
        echo "[LOI] Khong the cap nhat pip. Kiem tra ket noi Internet roi thu lai."
        pause_exit 1
    }
    REQ_FILE="$DIR/requirements.txt"
    if [ -f "$DIR/backend/requirements.txt" ] && [ ! -f "$REQ_FILE" ]; then
        REQ_FILE="$DIR/backend/requirements.txt"
    fi
    "$VENV_DIR/bin/python3" -m pip install --prefer-binary -r "$REQ_FILE" || {
        echo "[LOI] Cai dat thu vien Python that bai. Vui long kiem tra log phia tren."
        pause_exit 1
    }
fi

# 3. Runtime directories & environment
mkdir -p "$DIR/data/logs" "$DIR/data/backups" "$DIR/data/outbox/pdf"

if [ ! -f "$DIR/.env" ] && [ -f "$DIR/.env.example" ]; then
    echo "[*] Khoi tao .env tu .env.example (JWT_SECRET_KEY ngau nhien se duoc sinh tu dong)..."
    cp "$DIR/.env.example" "$DIR/.env"
    chmod 600 "$DIR/.env" 2>/dev/null || true
fi

PORT="${FASTAPI_PORT:-${PORT:-8100}}"
export ON_PREMISE_MODE="${ON_PREMISE_MODE:-true}"
export TZ="${TZ:-Asia/Ho_Chi_Minh}"
export PYTHONPATH="$DIR:$DIR/backend"

LAN_IP="$(ipconfig getifaddr en0 2>/dev/null || ipconfig getifaddr en1 2>/dev/null || true)"
if [ -z "$LAN_IP" ]; then
    LAN_IP="$("$VENV_DIR/bin/python3" -c "import socket; s=socket.socket(socket.AF_INET,socket.SOCK_DGRAM); s.connect(('8.8.8.8',80)); print(s.getsockname()[0]); s.close()" 2>/dev/null || echo '127.0.0.1')"
fi

echo ""
echo "----------------------------------------------------------------------"
echo "  Local URL  : http://localhost:$PORT"
echo "  Store LAN  : http://$LAN_IP:$PORT  (Mo tren dien thoai nhan vien cung WiFi)"
echo "  Tai khoan  : admin / PIN 1234  (Hay doi ma PIN ngay sau khi vao!)"
echo "----------------------------------------------------------------------"
echo ""

open_app_window() {
    local URL="http://localhost:$PORT"
    if [ -d "/Applications/Google Chrome.app" ]; then
        open -n -a "/Applications/Google Chrome.app" --args --app="$URL"
        osascript -e 'tell application "Google Chrome" to activate' 2>/dev/null || true
    elif [ -d "$HOME/Applications/Google Chrome.app" ]; then
        open -n -a "$HOME/Applications/Google Chrome.app" --args --app="$URL"
        osascript -e 'tell application "Google Chrome" to activate' 2>/dev/null || true
    elif [ -d "/Applications/Microsoft Edge.app" ]; then
        open -n -a "/Applications/Microsoft Edge.app" --args --app="$URL"
        osascript -e 'tell application "Microsoft Edge" to activate' 2>/dev/null || true
    elif [ -d "$HOME/Applications/Microsoft Edge.app" ]; then
        open -n -a "$HOME/Applications/Microsoft Edge.app" --args --app="$URL"
        osascript -e 'tell application "Microsoft Edge" to activate' 2>/dev/null || true
    elif [ -d "/Applications/Brave Browser.app" ]; then
        open -n -a "/Applications/Brave Browser.app" --args --app="$URL"
        osascript -e 'tell application "Brave Browser" to activate' 2>/dev/null || true
    elif [ -d "$HOME/Applications/Brave Browser.app" ]; then
        open -n -a "$HOME/Applications/Brave Browser.app" --args --app="$URL"
        osascript -e 'tell application "Brave Browser" to activate' 2>/dev/null || true
    else
        open "http://localhost:$PORT"
    fi
}

wait_and_open() {
    for _ in $(seq 1 30); do
        if curl -sf "http://127.0.0.1:$PORT/api/v1/main/ping" | grep -q "running"; then
            open_app_window
            return 0
        fi
        sleep 1
    done
    open_app_window
}

if [ "$NO_BROWSER" != "1" ]; then
    (wait_and_open) &
fi

exec "$VENV_DIR/bin/python3" -m uvicorn backend.main:app --host 0.0.0.0 --port "$PORT"
