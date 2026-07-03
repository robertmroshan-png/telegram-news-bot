# Zerodha AI Trading Bot

Phase 1 framework complete.

## Quick Start
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
cp .env.template .env
python src/main.py
python scripts/run_scheduler.py
python scripts/run_dry_run.py
open http://localhost:8000

## Docker
docker-compose up --build

## Telegram
python -c "from src.notifications.telegram_service import TelegramService; TelegramService().send('hello')"
