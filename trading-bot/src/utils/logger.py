"""
Custom log handlers and helpers to push everything to SQLite + console.
"""

from __future__ import annotations

import json
from datetime import datetime
from typing import Any, Dict

from loguru import logger

from src.utils.db import get_connection


def _write_db_log(message: str, level: str, module: str, extra: Dict[str, Any] | None) -> None:
    entry = {
        "created_at": datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S.%f"),
        "level": level,
        "module": module,
        "message": message,
        "meta": json.dumps(extra or {}),
    }
    try:
        with get_connection() as conn:
            conn.execute(
                "INSERT INTO logs (created_at, level, module, message, meta) VALUES (?, ?, ?, ?, ?)",
                (entry["created_at"], entry["level"], entry["module"], entry["message"], entry["meta"]),
            )
            conn.commit()
    except Exception as exc:  # pragma: no cover
        print(f"DB log write failed: {exc}")


class SQLiteSink:
    def write(self, message: str) -> None:
        try:
            record = logger.parse(message).record
            level = record.level.name
            module = record.name
            extra = {k: v for k, v in record.extra.items() if v is not None}
            _write_db_log(record.message, level, module, extra)
        except Exception:  # pragma: no cover
            _write_db_log(message, "INFO", __name__, {})

    def flush(self) -> None:  # pragma: no cover - interface needs this method
        pass

    def close(self) -> None:  # pragma: no cover
        pass


def setup_logger(log_file: str = "logs/bot.log") -> None:
    logger.remove()
    fmt = (
        "<green>{time:YYYY-MM-DD HH:mm:ss.SSS}</green> | <level>{level}</level> |"
        " {name}:{function}:{line} - <level>{message}</level>"
    )
    logger.add(
        log_file,
        rotation="10 MB",
        retention="14 days",
        encoding="utf-8",
        format=fmt,
    )
    logger.add(
        SQLiteSink(),
        level="INFO",
        format="{message}",
    )
    logger.add(
        lambda msg: print(msg, end=""),
        level="INFO",
        colorize=True,
    )
