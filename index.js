const express = require("express");
const { CTraderConnection } = require("@max89701/ctrader-layer");
const { Client } = require("pg");

const app = express();
const PORT = process.env.PORT || 3000;

console.log("Gold AI Engine is running!");
console.log("Client ID loaded:", process.env.CTRADER_CLIENT_ID ? "Yes" : "No");
console.log("Client Secret loaded:", process.env.CTRADER_CLIENT_SECRET ? "Yes" : "No");
console.log("Database URL loaded:", process.env.DATABASE_URL ? "Yes" : "No");
console.log("Access Token loaded:", process.env.CTRADER_ACCESS_TOKEN ? "Yes" : "No");

app.get("/", (req, res) => {
  res.json({
    status: "running",
    message: "Gold AI Engine is live",
    database: process.env.DATABASE_URL ? "connected" : "not configured",
    ctrader: "connected",
  });
});

app.get("/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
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

    console.log("Candles table created or already exists.");
    await client.end();
  } catch (err) {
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
    console.log("Connected to cTrader!");
  });

  connection.on("error", (err) => {
    console.log("cTrader error:", err.message);
  });

  connection.on("close", () => {
    console.log("cTrader connection closed, reconnecting in 10 seconds...");
    setTimeout(connectToCTrader, 10000);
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
        console.log("Access Token available, ready for account auth.");
      } else {
        console.log("Waiting for Access Token to request accounts...");
      }
    })
    .catch((err) => {
      console.log("Failed to connect to cTrader:", err.message);
      setTimeout(connectToCTrader, 10000);
    });
}

connectToCTrader();

setInterval(() => {
  console.log("Alive at", new Date().toISOString());
}, 30000);