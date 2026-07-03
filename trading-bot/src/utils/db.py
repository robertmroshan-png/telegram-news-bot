import sqlite3
from datetime import datetime
from pathlib import Path
from typing import Any, Dict, List, Optional

from loguru import logger

from config.settings import settings

DB_PATH = str(Path(__file__).resolve().parents[2] / "trading_bot.db")


def get_connection() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA journal_mode=WAL")
    return conn


def init_db() -> None:
    with get_connection() as conn:
        conn.executescript(
            """
            CREATE TABLE IF NOT EXISTS signals (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
                symbol TEXT NOT NULL,
                exchange TEXT DEFAULT 'NSE',
                signal_type TEXT NOT NULL,
                timeframe TEXT,
                entry REAL,
                stop_loss REAL,
                target REAL,
                confidence REAL,
                risk_reward REAL,
                reasons TEXT,
                indicator_values TEXT,
                extra JSON
            );

            CREATE TABLE IF NOT EXISTS trades (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
                signal_id INTEGER REFERENCES signals(id),
                symbol TEXT NOT NULL,
                exchange TEXT DEFAULT 'NSE',
                trade_type TEXT NOT NULL,
                status TEXT NOT NULL DEFAULT 'OPEN',
                entry_price REAL NOT NULL,
                exit_price REAL,
                quantity INTEGER NOT NULL,
                stop_loss REAL,
                target REAL,
                pnl REAL,
                pnl_pct REAL,
                fees REAL DEFAULT 0,
                notes TEXT,
                extra JSON
            );

            CREATE TABLE IF NOT EXISTS daily_stats (
                date TEXT PRIMARY KEY,
                trades_count INTEGER DEFAULT 0,
                wins INTEGER DEFAULT 0,
                losses INTEGER DEFAULT 0,
                gross_pnl REAL DEFAULT 0,
                net_pnl REAL DEFAULT 0,
                max_drawdown REAL DEFAULT 0,
                updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
            );

            CREATE TABLE IF NOT EXISTS logs (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
                level TEXT NOT NULL,
                module TEXT,
                message TEXT NOT NULL,
                meta JSON
            );

            CREATE INDEX IF NOT EXISTS idx_signals_symbol ON signals(symbol);
            CREATE INDEX IF NOT EXISTS idx_trades_symbol ON trades(symbol);
            CREATE INDEX IF NOT EXISTS idx_trades_status ON trades(status);
            CREATE INDEX IF NOT EXISTS idx_daily_stats_date ON daily_stats(date);
            """
        )
        conn.commit()
    logger.info("Database initialized.")


def insert_signal(data: Dict[str, Any]) -> int:
    with get_connection() as conn:
        cur = conn.execute(
            """
            INSERT INTO signals (
                symbol, exchange, signal_type, timeframe, entry, stop_loss, target,
                confidence, risk_reward, reasons, indicator_values, extra
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                data.get("symbol"),
                data.get("exchange", "NSE"),
                data.get("signal_type"),
                data.get("timeframe"),
                data.get("entry"),
                data.get("stop_loss"),
                data.get("target"),
                data.get("confidence"),
                data.get("risk_reward"),
                data.get("reasons"),
                data.get("indicator_values"),
                str(data.get("extra", {})),
            ),
        )
        sid = cur.lastrowid
        conn.commit()
        return sid


def insert_trade(data: Dict[str, Any]) -> int:
    with get_connection() as conn:
        cur = conn.execute(
            """
            INSERT INTO trades (
                signal_id, symbol, exchange, trade_type, status, entry_price,
                exit_price, quantity, stop_loss, target, pnl, pnl_pct, fees, notes, extra
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                data.get("signal_id"),
                data.get("symbol"),
                data.get("exchange", "NSE"),
                data.get("trade_type"),
                data.get("status", "OPEN"),
                data.get("entry_price"),
                data.get("exit_price"),
                data.get("quantity"),
                data.get("stop_loss"),
                data.get("target"),
                data.get("pnl"),
                data.get("pnl_pct"),
                data.get("fees", 0),
                data.get("notes"),
                str(data.get("extra", {})),
            ),
        )
        tid = cur.lastrowid
        conn.commit()
        return tid


def update_trade(trade_id: int, data: Dict[str, Any]) -> None:
    sets, values = [], []
    allowed = [
        "status", "exit_price", "pnl", "pnl_pct", "fees", "notes", "updated_at"
    ]
    for key in allowed:
        if key in data:
            sets.append(f"{key}=?")
            values.append(data[key])
    if not sets:
        return
    values.append(trade_id)
    with get_connection() as conn:
        conn.execute(f"UPDATE trades SET {', '.join(sets)} WHERE id=?", values)
        conn.commit()


def fetch_open_trades() -> List[Dict[str, Any]]:
    with get_connection() as conn:
        rows = conn.execute(
            "SELECT * FROM trades WHERE status='OPEN' ORDER BY created_at ASC"
        ).fetchall()
        return [dict(r) for r in rows]


def get_recent_signals(limit: int = 200) -> List[Dict[str, Any]]:
    return fetch_recent_signals(limit)


def fetch_recent_signals(limit: int = 200) -> List[Dict[str, Any]]:
    with get_connection() as conn:
        rows = conn.execute(
            "SELECT * FROM signals ORDER BY created_at DESC LIMIT ?",
            (limit,),
        ).fetchall()
        return [dict(r) for r in rows]


def fetch_trade_summary() -> Dict[str, Any]:
    with get_connection() as conn:
        row = conn.execute(
            """
            SELECT
                COUNT(*) AS total_trades,
                SUM(CASE WHEN status='CLOSED' AND pnl>0 THEN 1 ELSE 0 END) AS wins,
                SUM(CASE WHEN status='CLOSED' AND pnl<=0 THEN 1 ELSE 0 END) AS losses,
                SUM(CASE WHEN status='CLOSED' THEN pnl ELSE 0 END) AS net_pnl,
                SUM(CASE WHEN status='CLOSED' THEN pnl_pct ELSE 0 END) AS total_pnl_pct,
                AVG(CASE WHEN status='CLOSED' THEN pnl_pct ELSE NULL END) AS avg_pnl_pct
            FROM trades
            """
        ).fetchone()
        return dict(row or {})
