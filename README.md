 This project, AlgoTrader Pro, is a full-stack automated trading bot prototype designed to simulate market activity and execute trades based on simple
  algorithmic logic.

  Core Components


   1. Backend (Python/FastAPI)
       * `market_sim.py`: A simulator that generates real-time price fluctuations for a simulated asset (e.g., BTC/USD) using random volatility.
       * `main.py`: The central server that:
           * Streams live data (price, portfolio value, trades) via WebSockets.
           * Contains the Trading Logic: It automatically "buys" based on a random trigger and "sells" when it reaches a 2% profit or a 1% stop-loss.
           * Manages a virtual portfolio starting with $10,000.


   2. Frontend (React/Vite)
       * Live Dashboard: A responsive UI that displays a scrolling price chart (using Recharts) and real-time portfolio stats.
       * Bot Controls: A toggle button to start/stop the automated trading logic.
       * Trade History: A list showing recent BUY/SELL actions and their resulting Profit/Loss percentages.


   3. Integration
       * `start_bot.bat`: A batch script at the root level designed to launch both the backend and frontend services simultaneously.


  How it Works
  When the bot is active, the backend continuously "ticks" the market price. The frontend receives these ticks instantly via WebSockets to update the UI.
  If the bot is enabled, the backend checks every tick to see if it should enter or exit a trade, updating your virtual balance accordingly.
