#!/usr/bin/env python3
"""
One-click launcher for the AI Trading Bot.
Runs market scanner in a loop with Telegram alerts.
"""
import sys
import time
from pathlib import Path

root = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(root))

from scripts.run_live_scan import main as scanner_main

if __name__ == "__main__":
    scanner_main()
