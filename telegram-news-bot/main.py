#!/usr/bin/env python3
import logging
import asyncio
from datetime import datetime
from apscheduler.schedulers.asyncio import AsyncIOScheduler
from telegram import Update
from telegram.ext import Application, CommandHandler, ContextTypes, MessageHandler, filters
from config import Config
from database import NewsDatabase
from news_sources import NewsAggregator
from digest_formatter import DigestFormatter
from data_fetcher import DataFetcher

logging.basicConfig(
    level=getattr(logging, Config.LOG_LEVEL),
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

db = NewsDatabase()
scheduler = AsyncIOScheduler()

async def send_digest(context: ContextTypes.DEFAULT_TYPE, user_id=None):
    """Fetch news and send digest to authorized users."""
    try:
        logger.info("Fetching news for digest...")
        news_data = NewsAggregator.fetch_all_news()

        users_to_notify = [user_id] if user_id else Config.AUTHORIZED_USERS
        for uid in users_to_notify:
            user_settings = db.get_user_settings(uid)
            weather_cities = user_settings['weather_cities'] if user_settings else Config.WEATHER_CITIES

            digest_text = DigestFormatter.format_digest(news_data, weather_cities)
            messages = DigestFormatter.split_message(digest_text)

            for msg in messages:
                await context.bot.send_message(chat_id=uid, text=msg)
                logger.info(f"Digest sent to {uid}")

            db.log_digest_sent(uid, digest_text[:500])

        db.clear_old_cache()
        logger.info("Digest delivery complete")
    except Exception as e:
        logger.error(f"Error sending digest: {e}")
        for uid in Config.AUTHORIZED_USERS:
            try:
                await context.bot.send_message(chat_id=uid, text=f"⚠️ Error generating digest: {str(e)[:100]}")
            except:
                pass

async def start(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Start command."""
    if update.effective_user.id not in Config.AUTHORIZED_USERS:
        await update.message.reply_text("Sorry, you're not authorized to use this bot.")
        return

    await update.message.reply_text(
        "👋 Welcome to News Digest Bot!\n\n"
        "Commands:\n"
        "/digest — Send digest now\n"
        "/settime HH:MM — Change delivery time\n"
        "/addcity CITY — Add weather city\n"
        "/removecity CITY — Remove weather city\n"
        "/swiss — Switzerland news only\n"
        "/news — World news only\n"
        "/help — Show this message"
    )

async def digest_command(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Send digest on demand."""
    if update.effective_user.id not in Config.AUTHORIZED_USERS:
        await update.message.reply_text("Not authorized.")
        return

    await update.message.reply_text("⏳ Generating digest...")
    await send_digest(context, user_id=update.effective_user.id)

async def settime_command(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Set daily delivery time."""
    if update.effective_user.id not in Config.AUTHORIZED_USERS:
        await update.message.reply_text("Not authorized.")
        return

    if not context.args or len(context.args) != 1:
        await update.message.reply_text("Usage: /settime HH:MM (e.g., /settime 22:00)")
        return

    time_str = context.args[0]
    try:
        datetime.strptime(time_str, '%H:%M')
        db.update_user_settings(update.effective_user.id, delivery_time=time_str)
        await update.message.reply_text(f"✅ Delivery time set to {time_str}")
        logger.info(f"Delivery time for {update.effective_user.id} set to {time_str}")
    except ValueError:
        await update.message.reply_text("Invalid time format. Use HH:MM (e.g., 22:00)")

async def addcity_command(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Add a weather city."""
    if update.effective_user.id not in Config.AUTHORIZED_USERS:
        await update.message.reply_text("Not authorized.")
        return

    if not context.args:
        await update.message.reply_text("Usage: /addcity CITY")
        return

    city = ' '.join(context.args)
    user_settings = db.get_user_settings(update.effective_user.id)
    cities = user_settings['weather_cities'] if user_settings else []
    if city not in cities:
        cities.append(city)
        db.update_user_settings(update.effective_user.id, weather_cities=cities)
        await update.message.reply_text(f"✅ Added {city} to weather cities")
    else:
        await update.message.reply_text(f"{city} is already in your list")

async def removecity_command(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Remove a weather city."""
    if update.effective_user.id not in Config.AUTHORIZED_USERS:
        await update.message.reply_text("Not authorized.")
        return

    if not context.args:
        await update.message.reply_text("Usage: /removecity CITY")
        return

    city = ' '.join(context.args)
    user_settings = db.get_user_settings(update.effective_user.id)
    cities = user_settings['weather_cities'] if user_settings else []
    if city in cities:
        cities.remove(city)
        db.update_user_settings(update.effective_user.id, weather_cities=cities)
        await update.message.reply_text(f"✅ Removed {city} from weather cities")
    else:
        await update.message.reply_text(f"{city} not found in your list")

async def help_command(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Help command."""
    if update.effective_user.id not in Config.AUTHORIZED_USERS:
        return

    await start(update, context)

def schedule_digest(app):
    """Schedule daily digest delivery based on user settings."""
    for user_id in Config.AUTHORIZED_USERS:
        user_settings = db.get_user_settings(user_id)
        delivery_time = user_settings['delivery_time'] if user_settings else Config.DELIVERY_TIME

        hour, minute = map(int, delivery_time.split(':'))
        job_id = f"digest_{user_id}"

        scheduler.add_job(
            send_digest,
            'cron',
            hour=hour,
            minute=minute,
            args=(app.context_types.context_cls,),
            kwargs={'user_id': user_id},
            id=job_id,
            replace_existing=True
        )
        logger.info(f"Scheduled digest for user {user_id} at {delivery_time}")

async def main():
    """Start the bot."""
    logger.info("Starting News Digest Bot...")

    app = Application.builder().token(Config.BOT_TOKEN).build()

    # Add command handlers
    app.add_handler(CommandHandler("start", start))
    app.add_handler(CommandHandler("digest", digest_command))
    app.add_handler(CommandHandler("settime", settime_command))
    app.add_handler(CommandHandler("addcity", addcity_command))
    app.add_handler(CommandHandler("removecity", removecity_command))
    app.add_handler(CommandHandler("help", help_command))

    # Schedule jobs
    scheduler.start()
    schedule_digest(app)

    async with app:
        await app.start()
        logger.info("Bot is running...")
        try:
            await asyncio.Event().wait()
        except KeyboardInterrupt:
            logger.info("Shutting down...")
        finally:
            await app.stop()
            scheduler.shutdown()

if __name__ == '__main__':
    try:
        asyncio.run(main())
    except KeyboardInterrupt:
        logger.info("Bot stopped")
    except Exception as e:
        logger.error(f"Fatal error: {e}")
