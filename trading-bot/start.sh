#!/usr/bin/env bash
# Launch bot + dashboard in mock mode. Ctrl+C to stop both.
set -e
cd "$(dirname "$0")"

if [ ! -d venv ]; then
  python3 -m venv venv
  ./venv/bin/pip install --quiet --disable-pip-version-check \
    fastapi 'uvicorn[standard]' python-dotenv loguru pandas numpy requests jinja2 pydantic
fi

trap 'kill 0' INT TERM
./venv/bin/python src/main.py &
./venv/bin/uvicorn src.api.dashboard:app --host 127.0.0.1 --port 8000 &
echo ""
echo "  Bot:       running (mock mode, paper trading)"
echo "  Dashboard: http://127.0.0.1:8000"
echo "  Ctrl+C to stop."
echo ""
wait
