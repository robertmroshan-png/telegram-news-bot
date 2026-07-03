"""
Improved FastAPI dashboard with status and signal endpoints.
"""
from __future__ import annotations

import logging
from pathlib import Path
from typing import Any, Dict, List, Optional

from fastapi import FastAPI, Request
from fastapi.responses import HTMLResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates

from config.settings import settings

app = FastAPI(title="AI Trading Bot Dashboard")
BASE_DIR = Path(__file__).resolve().parent.parent.parent
templates = Jinja2Templates(directory=str(BASE_DIR / "dashboard" / "templates"))
app.mount("/static", StaticFiles(directory=str(BASE_DIR / "dashboard" / "static")), name="static")
logger = logging.getLogger(__name__)
_status: Dict[str, Any] = {
    "mode": settings.trading_mode,
    "market_open": False,
    "latest_signals": [],
    "telegram_enabled": False,
}


@app.get("/", response_class=HTMLResponse)
def home(request: Request):
    return templates.TemplateResponse("index.html", {"request": request, "status": _status})


@app.get("/status", response_class=JSONResponse)
def status():
    return _status


@app.post("/status", response_class=JSONResponse)
def update_status(payload: Dict[str, Any]):
    _status.update(payload)
    logger.info("Dashboard status updated: %s", _status)
    return _status


@app.get("/signals", response_class=JSONResponse)
def signals(limit: int = 25):
    try:
        from src.utils.db import get_recent_signals

        rows = get_recent_signals(limit)
        _status["latest_signals"] = rows
        return {"signals": rows}
    except Exception as exc:
        logger.warning("signals fetch failed: %s", exc)
        return {"signals": []}


@app.post("/signals", response_class=JSONResponse)
def add_signal(signal: Dict[str, Any]):
    try:
        from src.utils.db import insert_signal

        insert_signal(signal)
        _status.setdefault("latest_signals", [])
        _status["latest_signals"].insert(0, signal)
        _status["latest_signals"] = _status["latest_signals"][:50]
        return {"ok": True}
    except Exception as exc:
        logger.warning("signal insert failed: %s", exc)
        return JSONResponse({"ok": False, "error": str(exc)}, status_code=400)


@app.get("/telegram/test", response_class=JSONResponse)
def telegram_test():
    try:
        from src.notifications.telegram_service import TelegramService

        telegram = TelegramService()
        text = "✅ Dashboard Telegram test message"
        sent = telegram.send(text)
        return {"enabled": telegram.enabled, "sent": sent}
    except Exception as exc:
        return {"enabled": False, "sent": False, "error": str(exc)}
