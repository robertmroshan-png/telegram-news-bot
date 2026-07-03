import unittest
from decimal import Decimal
from datetime import datetime
from core.paper_trader import PaperTrader


class PaperTraderTestCase(unittest.TestCase):
    def test_size_by_risk(self):
        pt = PaperTrader(capital=Decimal("10000"))
        size = pt.size_by_risk(Decimal("100"), Decimal("99"))
        self.assertEqual(size, 100)

    def test_open_close_updates_pnl(self):
        pt = PaperTrader(capital=Decimal("10000"))
        pos = pt.open({
            "symbol": "RELIANCE",
            "entry": 100,
            "stop_loss": 99,
            "signal_type": "BUY",
            "confidence": 90,
            "signal_id": 1,
        }, now=datetime.now())
        self.assertIsNotNone(pos)
        trade = pt.close("RELIANCE", Decimal("105"))
        self.assertEqual(trade["pnl"], 500.0)
        self.assertEqual(len(pt.trade_log), 1)

    def test_hit_daily_loss(self):
        pt = PaperTrader(capital=Decimal("10000"))
        pt.daily_peak = Decimal("10000")
        pt.daily_pnl = Decimal("-300")
        self.assertTrue(pt.hit_daily_loss())
        pt.daily_pnl = Decimal("-50")
        self.assertFalse(pt.hit_daily_loss())


if __name__ == "__main__":
    unittest.main()
