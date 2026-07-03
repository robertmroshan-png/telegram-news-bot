#!/usr/bin/env python3
"""
Verify Zerodha API credentials before going live
Run: python scripts/verify_zerodha_credentials.py
"""
import sys
import os
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

import requests
from config.settings import settings


def check_credentials():
    """Test Zerodha API credentials"""
    print("\n" + "=" * 60)
    print("🔐 Zerodha API Credential Verification")
    print("=" * 60 + "\n")

    # 1. Check if credentials are configured
    print("1️⃣  Checking credentials in .env...")
    if not settings.kite_api_key:
        print("   ❌ KITE_API_KEY is empty")
        return False

    if not settings.kite_access_token:
        print("   ❌ KITE_ACCESS_TOKEN is empty")
        return False

    print(f"   ✅ API Key: {settings.kite_api_key[:10]}...")
    print(f"   ✅ Access Token: {settings.kite_access_token[:10]}...")

    # 2. Test API connectivity
    print("\n2️⃣  Testing API connectivity...")
    headers = {
        "Authorization": f"token {settings.kite_api_key}:{settings.kite_access_token}",
        "X-Kite-Version": "3",
    }

    try:
        resp = requests.get(
            "https://api.kite.trade/user/profile",
            headers=headers,
            timeout=10,
        )

        if resp.status_code == 200:
            data = resp.json()
            if data.get("status") == "success":
                user = data.get("data", {})
                print(f"   ✅ Connected to Zerodha!")
                print(f"      User ID: {user.get('user_id')}")
                print(f"      Email: {user.get('email')}")
                print(f"      Account Type: {user.get('user_type')}")
            else:
                print(f"   ❌ API Response Error: {data}")
                return False
        else:
            print(f"   ❌ API Error: {resp.status_code}")
            print(f"      {resp.text}")
            return False

    except requests.exceptions.RequestException as e:
        print(f"   ❌ Connection Failed: {e}")
        return False

    # 3. Test Market Quote
    print("\n3️⃣  Fetching live stock quotes...")
    try:
        resp = requests.get(
            "https://api.kite.trade/quote",
            params={"i": ["NSE:RELIANCE", "NSE:INFY", "NSE:TCS"]},
            headers=headers,
            timeout=10,
        )

        if resp.status_code == 200:
            data = resp.json()
            if data.get("status") == "success":
                quotes = data.get("data", {})
                print(f"   ✅ Live Quotes Fetched!")
                for symbol, quote in quotes.items():
                    price = quote.get("last_price", "N/A")
                    print(f"      {symbol}: ₹{price}")
            else:
                print(f"   ⚠️  Quote Error: {data}")
        else:
            print(f"   ❌ Quote Error: {resp.status_code}")

    except Exception as e:
        print(f"   ⚠️  Could not fetch quotes: {e}")

    # 4. Test Holdings
    print("\n4️⃣  Checking account holdings...")
    try:
        resp = requests.get(
            "https://api.kite.trade/portfolio/holdings",
            headers=headers,
            timeout=10,
        )

        if resp.status_code == 200:
            data = resp.json()
            if data.get("status") == "success":
                holdings = data.get("data", [])
                if holdings:
                    print(f"   ✅ Found {len(holdings)} holdings")
                    for h in holdings[:5]:
                        print(f"      {h.get('tradingsymbol')}: {h.get('quantity')} qty")
                else:
                    print(f"   ℹ️  No holdings (fresh account)")
            else:
                print(f"   ⚠️  Holdings Error: {data}")
        else:
            print(f"   ⚠️  Holdings Error: {resp.status_code}")

    except Exception as e:
        print(f"   ⚠️  Could not fetch holdings: {e}")

    # 5. Test Orders (no placement, just check status)
    print("\n5️⃣  Checking open orders...")
    try:
        resp = requests.get(
            "https://api.kite.trade/orders",
            headers=headers,
            timeout=10,
        )

        if resp.status_code == 200:
            data = resp.json()
            if data.get("status") == "success":
                orders = data.get("data", [])
                if orders:
                    print(f"   ℹ️  Found {len(orders)} open orders")
                else:
                    print(f"   ✅ No open orders (clean slate)")
            else:
                print(f"   ⚠️  Orders Error: {data}")
        else:
            print(f"   ⚠️  Orders Error: {resp.status_code}")

    except Exception as e:
        print(f"   ⚠️  Could not fetch orders: {e}")

    print("\n" + "=" * 60)
    print("✅ VERIFICATION COMPLETE - Ready for Live Trading!")
    print("=" * 60)
    print("\n📝 Next steps:")
    print("   1. Set TRADING_MODE=live in .env")
    print("   2. Review LIVE_TRADING_SETUP.md for risk management")
    print("   3. Run: python src/main.py")
    print("   4. Monitor first trades in Telegram\n")
    return True


if __name__ == "__main__":
    success = check_credentials()
    sys.exit(0 if success else 1)
