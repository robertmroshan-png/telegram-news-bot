"""
Zerodha Daily Auto-Login — refreshes KITE_ACCESS_TOKEN in .env every morning.

How Zerodha login works:
  1. Generate a login URL with your api_key
  2. User logs in → Zerodha redirects to your redirect URL with ?request_token=xxx
  3. POST that token + TOTP to get an access_token (valid until 6 AM next day)

This script automates step 2 using Selenium (headless Chrome) + pyotp for TOTP.

Setup (one-time):
  pip install selenium pyotp python-dotenv kiteconnect
  pip install webdriver-manager   # auto-downloads ChromeDriver

Required .env variables:
  KITE_API_KEY=
  KITE_API_SECRET=
  KITE_USER_ID=       (your Zerodha client ID, e.g. ZA1234)
  KITE_PASSWORD=      (Zerodha password)
  KITE_TOTP_SECRET=   (base32 TOTP secret from Zerodha 2FA setup)
"""
from __future__ import annotations

import os
import re
import sys
import time
import logging
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
log = logging.getLogger("zerodha_login")

try:
    from dotenv import load_dotenv, set_key
    load_dotenv(ROOT / ".env")
except ImportError:
    log.error("python-dotenv not installed. Run: pip install python-dotenv")
    sys.exit(1)

try:
    import pyotp
except ImportError:
    log.error("pyotp not installed. Run: pip install pyotp")
    sys.exit(1)

try:
    from kiteconnect import KiteConnect
except ImportError:
    log.error("kiteconnect not installed. Run: pip install kiteconnect")
    sys.exit(1)


ENV_PATH = ROOT / ".env"

API_KEY     = os.getenv("KITE_API_KEY", "")
API_SECRET  = os.getenv("KITE_API_SECRET", "")
USER_ID     = os.getenv("KITE_USER_ID", "")
PASSWORD    = os.getenv("KITE_PASSWORD", "")
TOTP_SECRET = os.getenv("KITE_TOTP_SECRET", "")   # base32 secret from Zerodha 2FA page


def validate_env():
    missing = [k for k, v in {
        "KITE_API_KEY": API_KEY,
        "KITE_API_SECRET": API_SECRET,
        "KITE_USER_ID": USER_ID,
        "KITE_PASSWORD": PASSWORD,
        "KITE_TOTP_SECRET": TOTP_SECRET,
    }.items() if not v]
    if missing:
        log.error("Missing .env variables: %s", ", ".join(missing))
        log.error("Add them to %s and retry.", ENV_PATH)
        sys.exit(1)


def get_request_token() -> str:
    """Use headless Chrome + Selenium to login and capture the request_token."""
    try:
        from selenium import webdriver
        from selenium.webdriver.common.by import By
        from selenium.webdriver.support.ui import WebDriverWait
        from selenium.webdriver.support import expected_conditions as EC
        from selenium.webdriver.chrome.options import Options
        from webdriver_manager.chrome import ChromeDriverManager
        from selenium.webdriver.chrome.service import Service
    except ImportError:
        log.error("Selenium/webdriver-manager not installed.")
        log.error("Run: pip install selenium webdriver-manager")
        sys.exit(1)

    kite = KiteConnect(api_key=API_KEY)
    login_url = kite.login_url()

    opts = Options()
    opts.add_argument("--headless")
    opts.add_argument("--no-sandbox")
    opts.add_argument("--disable-dev-shm-usage")
    opts.add_argument("--window-size=1280,800")

    log.info("Launching headless Chrome for Zerodha login...")
    driver = webdriver.Chrome(
        service=Service(ChromeDriverManager().install()),
        options=opts,
    )
    wait = WebDriverWait(driver, 20)

    try:
        driver.get(login_url)

        # Enter user ID
        wait.until(EC.presence_of_element_located((By.ID, "userid")))
        driver.find_element(By.ID, "userid").send_keys(USER_ID)
        driver.find_element(By.ID, "password").send_keys(PASSWORD)
        driver.find_element(By.XPATH, "//button[@type='submit']").click()

        # Enter TOTP
        totp_code = pyotp.TOTP(TOTP_SECRET).now()
        wait.until(EC.presence_of_element_located((By.ID, "pin")))
        driver.find_element(By.ID, "pin").send_keys(totp_code)
        driver.find_element(By.XPATH, "//button[@type='submit']").click()

        # Wait for redirect and capture request_token from URL
        time.sleep(4)
        current_url = driver.current_url
        log.info("Redirected to: %s", current_url[:80])

        match = re.search(r"request_token=([^&]+)", current_url)
        if not match:
            log.error("request_token not found in URL: %s", current_url)
            sys.exit(1)

        return match.group(1)
    finally:
        driver.quit()


def save_access_token(token: str):
    """Write the new access token back into .env."""
    env_text = ENV_PATH.read_text()
    if "KITE_ACCESS_TOKEN=" in env_text:
        env_text = re.sub(r"KITE_ACCESS_TOKEN=.*", f"KITE_ACCESS_TOKEN={token}", env_text)
    else:
        env_text += f"\nKITE_ACCESS_TOKEN={token}\n"
    ENV_PATH.write_text(env_text)
    log.info("KITE_ACCESS_TOKEN updated in %s", ENV_PATH)


def run():
    validate_env()
    log.info("Starting Zerodha daily token refresh...")

    request_token = get_request_token()
    log.info("Got request_token: %s...", request_token[:8])

    kite = KiteConnect(api_key=API_KEY)
    session = kite.generate_session(request_token, api_secret=API_SECRET)
    access_token = session["access_token"]
    log.info("Access token generated: %s...", access_token[:8])

    save_access_token(access_token)
    log.info("Done. Token valid until 6 AM IST tomorrow.")
    return access_token


if __name__ == "__main__":
    run()
