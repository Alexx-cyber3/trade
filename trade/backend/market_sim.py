import random
import asyncio
from datetime import datetime

class MarketSimulator:
    def __init__(self, start_price=100.0, volatility=0.02):
        self.price = start_price
        self.volatility = volatility
        self.history = []

    def tick(self):
        change_percent = random.uniform(-self.volatility, self.volatility)
        self.price *= (1 + change_percent)
        self.history.append({
            "time": datetime.now().isoformat(),
            "price": round(self.price, 2)
        })
        if len(self.history) > 100:
            self.history.pop(0)
        return self.history[-1]

market = MarketSimulator()
