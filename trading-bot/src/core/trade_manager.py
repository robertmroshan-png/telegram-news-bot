from typing import Dict, Optional

class TradeManager:

    def __init__(self):
        self.open_positions = []
        self.trade_history = []

    def open_trade(self, trade):
        self.open_positions.append(trade)

    def close_trade(self, trade_id):
        pass

    def get_positions(self):
        return list(self.open_positions)
