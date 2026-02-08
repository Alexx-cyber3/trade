from fastapi import FastAPI, WebSocket
from fastapi.middleware.cors import CORSMiddleware
import asyncio
import json
import random  # Fixed: Added missing import
from market_sim import market

app = FastAPI()

# Updated CORS for better Windows compatibility
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # Temporarily using wildcard to ensure connection works
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

trading_active = False
balance = 10000.0
position = 0.0 
entry_price = 0.0
trades = []

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    global trading_active, balance, position, entry_price
    
    try:
        while True:
            tick_data = market.tick()
            signal = "HOLD"
            current_price = tick_data["price"]
            
            if trading_active:
                if position == 0:
                    if random.random() < 0.1: 
                        position = balance / current_price
                        balance = 0
                        entry_price = current_price
                        signal = "BUY"
                        trades.append({"type": "BUY", "price": current_price, "time": tick_data["time"]})
                else:
                    pnl_percent = (current_price - entry_price) / entry_price
                    if pnl_percent > 0.02 or pnl_percent < -0.01:
                        balance = position * current_price
                        position = 0
                        signal = "SELL"
                        trades.append({"type": "SELL", "price": current_price, "time": tick_data["time"], "pnl": round(pnl_percent * 100, 2)})

            portfolio_value = balance + (position * current_price)

            await websocket.send_text(json.dumps({
                "market": tick_data,
                "portfolio": {
                    "balance": round(balance, 2),
                    "position": round(position, 4),
                    "value": round(portfolio_value, 2),
                    "active": trading_active
                },
                "signal": signal,
                "recent_trades": trades[-5:]
            }))
            
            await asyncio.sleep(1)
    except Exception as e:
        print(f"WebSocket Error: {e}")

@app.post("/toggle-bot")
async def toggle_bot():
    global trading_active
    trading_active = not trading_active
    print(f"Bot toggled: {trading_active}")
    return {"status": "active" if trading_active else "inactive"}

if __name__ == "__main__":
    import uvicorn
    # Changed to 127.0.0.1 for better local reliability
    uvicorn.run(app, host="127.0.0.1", port=8000)