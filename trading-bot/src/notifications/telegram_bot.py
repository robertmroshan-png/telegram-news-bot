"""
Interactive Telegram Bot - handles /commands from the user.
Runs alongside the scanner loop using python-telegram-bot v20 async API.
"""
from __future__ import annotations

import asyncio
import logging
from decimal import Decimal
from typing import TYPE_CHECKING, Optional

from telegram import Update
from telegram.ext import Application, CommandHandler, ContextTypes

from config.settings import settings
from src.utils.db import fetch_open_trades, fetch_recent_signals, fetch_trade_summary

if TYPE_CHECKING:
    from src.core.paper_trader import PaperTrader

logger = logging.getLogger(__name__)

_paper_trader: Optional["PaperTrader"] = None


def set_paper_trader(trader: "PaperTrader") -> None:
    global _paper_trader
    _paper_trader = trader


async def cmd_start(update: Update, ctx: ContextTypes.DEFAULT_TYPE) -> None:
    await update.message.reply_html(
        "⚡ <b>Zerodha AI Trading Bot</b>\n\n"
        "I scan NSE stocks every 5 minutes and send BUY/SELL alerts.\n\n"
        "Commands:\n"
        "/status — bot mode and capital\n"
        "/signals — last 5 signals\n"
        "/positions — open paper trades\n"
        "/pnl — paper trading P&amp;L summary\n"
        "/help — this message"
    )


async def cmd_help(update: Update, ctx: ContextTypes.DEFAULT_TYPE) -> None:
    await cmd_start(update, ctx)


async def cmd_status(update: Update, ctx: ContextTypes.DEFAULT_TYPE) -> None:
    mode = settings.trading_mode.upper()
    capital = settings.capital
    max_positions = settings.max_open_positions
    min_conf = int(settings.min_confidence * 100)
    open_pos = len(_paper_trader.positions) if _paper_trader else 0
    daily_pnl = float(_paper_trader.daily_pnl) if _paper_trader else 0.0
    await update.message.reply_html(
        f"📊 <b>Bot Status</b>\n\n"
        f"Mode: <b>{mode}</b>\n"
        f"Capital: ₹{capital:,.0f}\n"
        f"Open positions: {open_pos}/{max_positions}\n"
        f"Min confidence: {min_conf}%\n"
        f"Daily P&amp;L: ₹{daily_pnl:+.2f}\n"
    )


async def cmd_signals(update: Update, ctx: ContextTypes.DEFAULT_TYPE) -> None:
    rows = fetch_recent_signals(limit=5)
    if not rows:
        await update.message.reply_text("No signals recorded yet.")
        return
    lines = ["📡 <b>Last 5 Signals</b>\n"]
    for r in rows:
        action = str(r.get("signal_type", "?")).upper()
        emoji = "🚀" if action == "BUY" else "🔴" if action == "SELL" else "⏳"
        ts = str(r.get("created_at", ""))[:16]
        lines.append(
            f"{emoji} <b>{r['symbol']}</b> {action} | conf {r.get('confidence', 0):.0f}% | {ts}"
        )
    await update.message.reply_html("\n".join(lines))


async def cmd_positions(update: Update, ctx: ContextTypes.DEFAULT_TYPE) -> None:
    if _paper_trader is None or not _paper_trader.positions:
        await update.message.reply_text("No open positions.")
        return
    lines = ["📂 <b>Open Positions</b>\n"]
    for symbol, pos in _paper_trader.positions.items():
        lines.append(
            f"• <b>{symbol}</b> {pos.side} | qty {pos.quantity} | entry ₹{float(pos.entry_price):.2f}"
        )
    await update.message.reply_html("\n".join(lines))


async def cmd_pnl(update: Update, ctx: ContextTypes.DEFAULT_TYPE) -> None:
    summary = fetch_trade_summary()
    daily_pnl = float(_paper_trader.daily_pnl) if _paper_trader else 0.0
    total = summary.get("total_trades", 0)
    wins = summary.get("wins", 0)
    losses = summary.get("losses", 0)
    net_pnl = summary.get("net_pnl") or 0.0
    winrate = (wins / (wins + losses) * 100) if (wins + losses) > 0 else 0.0
    await update.message.reply_html(
        f"💰 <b>Paper P&amp;L Summary</b>\n\n"
        f"Today's P&amp;L: ₹{daily_pnl:+.2f}\n"
        f"All-time trades: {total}\n"
        f"Wins: {wins} | Losses: {losses}\n"
        f"Win rate: {winrate:.1f}%\n"
        f"Net P&amp;L: ₹{net_pnl:+.2f}\n"
    )


def build_application() -> Application:
    token = settings.telegram_bot_token
    if not token:
        raise ValueError("TELEGRAM_BOT_TOKEN not set in .env")
    app = Application.builder().token(token).build()
    app.add_handler(CommandHandler("start", cmd_start))
    app.add_handler(CommandHandler("help", cmd_help))
    app.add_handler(CommandHandler("status", cmd_status))
    app.add_handler(CommandHandler("signals", cmd_signals))
    app.add_handler(CommandHandler("positions", cmd_positions))
    app.add_handler(CommandHandler("pnl", cmd_pnl))
    return app


async def run_bot() -> None:
    app = build_application()
    logger.info("Telegram command bot starting (polling)...")
    async with app:
        await app.start()
        await app.updater.start_polling(drop_pending_updates=True)
        logger.info("Telegram bot polling active.")
        # keep running until cancelled
        await asyncio.Event().wait()
