const express = require("express");
const { CTraderConnection } = require("@max89701/ctrader-layer");
const { Client } = require("pg");
const { analyzeMarketStructure, analyzeMultiTimeframe } = require("./analysis");
const { analyzeNewsTrading, analyzeScalping, executeScalpingOrder } = require("./strategies");
const { runScalpingBacktest } = require("./backtest");

const app = express();
const PORT = process.env.PORT || 3000;

let systemStatus = {
  startedAt: new Date().toISOString(),
  database: "unknown",
  ctrader: "disconnected",
  lastAlive: null,
  readyForData: false,
  xauusdSymbolId: null,
};

console.log("Gold AI Engine is running!");
console.log("Client ID loaded:", process.env.CTRADER_CLIENT_ID ? "Yes" : "No");
console.log("Client Secret loaded:", process.env.CTRADER_CLIENT_SECRET ? "Yes" : "No");
console.log("Database URL loaded:", process.env.DATABASE_URL ? "Yes" : "No");
console.log("Access Token loaded:", process.env.CTRADER_ACCESS_TOKEN ? "Yes" : "No");

app.get("/", (req, res) => {
  res.json({
    status: "running",
    message: "Gold AI Engine is live",
    database: systemStatus.database,
    ctrader: systemStatus.ctrader,
    readyForData: systemStatus.readyForData,
    xauusdSymbolId: systemStatus.xauusdSymbolId,
  });
});

app.get("/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

app.get("/status", (req, res) => {
  res.json(systemStatus);
});

app.get("/test-db", async (req, res) => {
  const client = new Client({ connectionString: process.env.DATABASE_URL });
  try {
    await client.connect();
    const result = await client.query("SELECT NOW() as current_time");
    await client.end();
    res.json({ success: true, time: result.rows[0].current_time });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.get("/ready", (req, res) => {
  res.json({
    ready: !!process.env.CTRADER_ACCESS_TOKEN,
    message: process.env.CTRADER_ACCESS_TOKEN
      ? "Access Token is set. System is ready for market data."
      : "Waiting for Access Token. Once the new cTrader app is Active, add CTRADER_ACCESS_TOKEN variable.",
  });
});

app.get("/analyze-test", (req, res) => {
  const sample = [
    { high: 2000, low: 1990, close: 1995 },
    { high: 2005, low: 1992, close: 2002 },
    { high: 2010, low: 1998, close: 2008 },
    { high: 2012, low: 2000, close: 2005 },
    { high: 2015, low: 2003, close: 2011 },
    { high: 2018, low: 2006, close: 2014 },
    { high: 2020, low: 2008, close: 2016 },
    { high: 2022, low: 2010, close: 2018 },
    { high: 2025, low: 2012, close: 2020 },
    { high: 2028, low: 2015, close: 2024 },
    { high: 2030, low: 2018, close: 2026 },
  ];

  const result = analyzeMultiTimeframe(sample, sample, sample, sample);
  res.json(result);
});

app.get("/scalping-test", (req, res) => {
  const sample = [
    { high: 2000, low: 1990, close: 1995 },
    { high: 2005, low: 1992, close: 2002 },
    { high: 2010, low: 1998, close: 2008 },
    { high: 2012, low: 2000, close: 2005 },
    { high: 2015, low: 2003, close: 2011 },
    { high: 2018, low: 2006, close: 2014 },
    { high: 2020, low: 2008, close: 2016 },
    { high: 2022, low: 2010, close: 2018 },
    { high: 2025, low: 2012, close: 2020 },
    { high: 2028, low: 2015, close: 2024 },
    { high: 2030, low: 2018, close: 2026 },
  ];

  const result = analyzeScalping(sample, sample, sample, sample);
  res.json(result);
});

app.get("/news-test", (req, res) => {
  const sample = [
    { high: 2000, low: 1990, close: 1995 },
    { high: 2005, low: 1992, close: 2002 },
    { high: 2010, low: 1998, close: 2008 },
    { high: 2012, low: 2000, close: 2005 },
    { high: 2015, low: 2003, close: 2011 },
    { high: 2018, low: 2006, close: 2014 },
    { high: 2020, low: 2008, close: 2016 },
    { high: 2022, low: 2010, close: 2018 },
    { high: 2025, low: 2012, close: 2020 },
    { high: 2028, low: 2015, close: 2024 },
    { high: 2030, low: 2018, close: 2026 },
  ];

  const result = analyzeNewsTrading("NFP", sample, sample, sample, sample);
  res.json(result);
});

app.get("/backtest-test", async (req, res) => {
  const sample = [];
  for (let i = 0; i < 100; i++) {
    const base = 2000 + Math.sin(i / 10) * 20;
    sample.push({
      high: base + 5,
      low: base - 5,
      close: base + Math.random() * 4 - 2,
    });
  }

  const result = await runScalpingBacktest(sample);
  res.json(result);
});

app.get("/order-test", async (req, res) => {
  const sampleSignal = {
    signal: "BUY",
    entryPrice: 2026.50,
    takeProfit: 2027.50,
    reason: "Test signal for order skeleton",
    m30Trend: "BULLISH",
  };

  const result = await executeScalpingOrder(null, 12345, sampleSignal, 1001);
  res.json(result);
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`HTTP server listening on port ${PORT}`);
});

async function setupDatabase() {
  const client = new Client({
    connectionString: process.env.DATABASE_URL,
  });

  try {
    await client.connect();
    systemStatus.database = "connected";
    console.log("Connected to PostgreSQL successfully!");

    await client.query(`
      CREATE TABLE IF NOT EXISTS candles (
        id SERIAL PRIMARY KEY,
        symbol VARCHAR(20) NOT NULL,
        timeframe VARCHAR(10) NOT NULL,
        open_time TIMESTAMP NOT NULL,
        open DECIMAL,
        high DECIMAL,
        low DECIMAL,
        close DECIMAL,
        volume DECIMAL,
        UNIQUE(symbol, timeframe, open_time)
      );
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS analysis_results (
        id SERIAL PRIMARY KEY,
        symbol VARCHAR(20) NOT NULL,
        timeframe VARCHAR(10) NOT NULL,
        created_at TIMESTAMP DEFAULT NOW(),
        signal VARCHAR(20),
        reason TEXT,
        data JSONB
      );
    `);

    console.log("Tables created or already exist.");
    await client.end();
  } catch (err) {
    systemStatus.database = "error";
    console.log("Database setup failed:", err.message);
  }
}

setupDatabase();

function connectToCTrader() {
  const connection = new CTraderConnection({
    host: "demo.ctraderapi.com",
    port: 5035,
  });

  connection.on("open", () => {
    systemStatus.ctrader = "connected";
    console.log("Connected to cTrader!");
  });

  connection.on("error", (err) => {
    systemStatus.ctrader = "error";
    console.log("cTrader error:", err.message);
  });

  connection.on("close", () => {
    systemStatus.ctrader = "disconnected";
    console.log("cTrader connection closed, reconnecting in 10 seconds...");
    setTimeout(connectToCTrader, 10000);
  });

  connection.on("message", (msg) => {
    console.log("Received message:", JSON.stringify(msg).substring(0, 300));
  });

  connection.on("ProtoOAGetAccountListByAccessTokenRes", async (payload) => {
    console.log("Account list received");
    if (payload.ctidTraderAccount && payload.ctidTraderAccount.length > 0) {
      const accountId = payload.ctidTraderAccount[0].ctidTraderAccountId;
      console.log("Using account ID:", accountId);

      try {
        await connection.sendCommand("ProtoOAAccountAuthReq", {
          ctidTraderAccountId: accountId,
          accessToken: process.env.CTRADER_ACCESS_TOKEN,
        });
        console.log("Account auth request sent.");
      } catch (err) {
        console.log("Account auth failed:", err.message);
      }
    }
  });

  connection.on("ProtoOAAccountAuthRes", async () => {
    console.log("Account auth successful!");
    systemStatus.readyForData = true;

    try {
      await connection.sendCommand("ProtoOASymbolsListReq", {
        ctidTraderAccountId: 0,
      });
      console.log("Symbols list request sent.");
    } catch (err) {
      console.log("Symbols request failed:", err.message);
    }
  });

  connection.on("ProtoOASymbolsListRes", (payload) => {
    console.log("Symbols list received. Count:", payload.symbol ? payload.symbol.length : 0);
    const gold = payload.symbol && payload.symbol.find(s => s.symbolName === "XAUUSD");
    if (gold) {
      systemStatus.xauusdSymbolId = gold.symbolId;
      console.log("XAUUSD found! Symbol ID:", gold.symbolId);
    } else {
      console.log("XAUUSD not found in list.");
    }
  });

  connection.open()
    .then(async () => {
      console.log("Connection opened, sending auth...");
      await connection.sendCommand("ProtoOAApplicationAuthReq", {
        clientId: process.env.CTRADER_CLIENT_ID,
        clientSecret: process.env.CTRADER_CLIENT_SECRET,
      });
      console.log("Application auth request sent successfully!");

      if (process.env.CTRADER_ACCESS_TOKEN) {
        setTimeout(async () => {
          try {
            await connection.sendCommand("ProtoOAGetAccountListByAccessTokenReq", {
              accessToken: process.env.CTRADER_ACCESS_TOKEN,
            });
            console.log("Account list request sent.");
          } catch (err) {
            console.log("Failed to request accounts:", err.message);
          }
        }, 2000);
      } else {
        console.log("Waiting for Access Token to request accounts...");
      }
    })
    .catch((err) => {
      systemStatus.ctrader = "error";
      console.log("Failed to connect to cTrader:", err.message);
      setTimeout(connectToCTrader, 10000);
    });
}

connectToCTrader();

setInterval(() => {
  systemStatus.lastAlive = new Date().toISOString();
  console.log("Alive at", systemStatus.lastAlive);
}, 30000);