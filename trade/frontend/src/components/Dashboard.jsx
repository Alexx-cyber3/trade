import React, { useState, useEffect, useRef } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Activity, DollarSign, TrendingUp, Power } from 'lucide-react';
import axios from 'axios';

const Dashboard = () => {
  const [data, setData] = useState([]);
  const [portfolio, setPortfolio] = useState({ balance: 10000, position: 0, value: 10000, active: false });
  const [trades, setTrades] = useState([]);
  const [error, setError] = useState(null);
  const ws = useRef(null);

  useEffect(() => {
    ws.current = new WebSocket('ws://127.0.0.1:8000/ws');
    
    ws.current.onmessage = (event) => {
      const message = JSON.parse(event.data);
      
      // Update chart data
      setData(prevData => {
        const newData = [...prevData, { time: message.market.time, price: message.market.price }];
        if (newData.length > 50) newData.shift(); // Keep chart scrolling
        return newData;
      });

      // Update portfolio
      setPortfolio(message.portfolio);
      
      // Update trades if new ones arrive
      if (message.recent_trades) {
        setTrades(message.recent_trades);
      }
    };
    
    ws.current.onerror = () => {
        setError("WebSocket Connection Failed. Is the backend running?");
    }

    return () => {
      if (ws.current) ws.current.close();
    };
  }, []);

  const toggleBot = async () => {
    try {
      setError(null);
      await axios.post('http://127.0.0.1:8000/toggle-bot');
    } catch (err) {
      console.error("Failed to toggle bot:", err);
      setError("Failed to connect to backend. Check console for details.");
    }
  };

  return (
    <div className="dashboard-container">
      {error && <div style={{background: '#ff4d4d', color: 'white', padding: '10px', borderRadius: '5px', marginBottom: '10px'}}>{error}</div>}
      <header className="header">
        <h1><Activity className="icon" /> AlgoTrader Pro</h1>
        <div className="status">
          <span className={`status-indicator ${portfolio.active ? 'active' : 'inactive'}`}>
            {portfolio.active ? '● LIVE' : '○ PAUSED'}
          </span>
        </div>
      </header>

      <div className="main-grid">
        {/* Chart Section */}
        <div className="card chart-card">
          <h2>Live Market Data (BTC/USD Simulated)</h2>
          <div className="chart-wrapper">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data}>
                <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                <XAxis dataKey="time" hide />
                <YAxis domain={['auto', 'auto']} stroke="#888" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid #333' }}
                  itemStyle={{ color: '#fff' }}
                />
                <Line type="monotone" dataKey="price" stroke="#00ff88" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Stats Panel */}
        <div className="sidebar">
          <div className="card stat-card">
            <h3>Total Equity</h3>
            <div className="stat-value text-green">
              ${portfolio.value?.toFixed(2)}
            </div>
            <div className="stat-label">Initial: $10,000.00</div>
          </div>

          <div className="card stat-card">
            <h3>Cash Balance</h3>
            <div className="stat-value">${portfolio.balance?.toFixed(2)}</div>
          </div>

          <div className="card control-card">
            <button 
              className={`btn-toggle ${portfolio.active ? 'btn-stop' : 'btn-start'}`}
              onClick={toggleBot}
            >
              <Power className="icon-sm" />
              {portfolio.active ? 'Stop Bot' : 'Start Bot'}
            </button>
          </div>

          <div className="card trades-card">
            <h3>Recent Activity</h3>
            <ul className="trade-list">
              {trades.slice().reverse().map((trade, idx) => (
                <li key={idx} className={`trade-item ${trade.type.toLowerCase()}`}>
                  <span className="trade-type">{trade.type}</span>
                  <span className="trade-price">@ {trade.price}</span>
                  {trade.pnl && (
                    <span className={`trade-pnl ${trade.pnl > 0 ? 'win' : 'loss'}`}>
                      {trade.pnl}%
                    </span>
                  )}
                </li>
              ))}
              {trades.length === 0 && <li className="empty-state">No trades yet...</li>}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
