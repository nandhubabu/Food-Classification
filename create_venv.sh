#!/usr/bin/env bash
# Simple helper to create & populate Python virtual environment
# Usage: ./create_venv.sh [python_executable]
# Default python executable: python3
set -euo pipefail
PYTHON_BIN=${1:-python3}
VENVDIR=.venv

if [ ! -x "$(command -v "$PYTHON_BIN")" ]; then
  echo "Error: Python executable '$PYTHON_BIN' not found." >&2
  exit 1
fi

echo "[*] Using Python: $($PYTHON_BIN -V)"
if [ -d "$VENVDIR" ]; then
  echo "[*] Virtualenv '$VENVDIR' already exists. Skipping creation."
else
  echo "[*] Creating virtual environment in $VENVDIR ..."
  $PYTHON_BIN -m venv "$VENVDIR"
fi

# Activate
# shellcheck disable=SC1091
source "$VENVDIR/bin/activate"

python -m pip install --upgrade pip
if [ -f requirements.txt ]; then
  echo "[*] Installing dependencies from requirements.txt ..."
  pip install -r requirements.txt
else
  echo "[!] requirements.txt not found; skipping dependency installation."
fi

cat > .env.example <<'EOF'
# Environment example for Flask app
MODEL_PATH=food_101_resnet50.pth
HOST=0.0.0.0
PORT=8000
WARM_MODEL=true
DEBUG=false
EOF

echo "[*] Done. Activate with: source $VENVDIR/bin/activate"
