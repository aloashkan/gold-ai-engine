const { CTraderConnection } = require("@max89701/ctrader-layer");
const { Client } = require("pg");

console.log("Gold AI Engine is running!");
console.log("Client ID loaded:", process.env.CTRADER_CLIENT_ID ? "Yes" : "No");
console.log("Client Secret loaded:", process.env.CTRADER_CLIENT_SECRET ? "Yes" : "No");
console.log("Database URL loaded:", process.env.DATABASE_URL ? "Yes" : "No");
console.log("Access Token loaded:", process.env.CTRADER_ACCESS_TOKEN ? "Yes" : "No");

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

async function start() {
  const connection = new CTraderConnection({
    host: "demo.ctraderapi.com",
    port: 5035,
  });

  connection.on("open", () => {
    console.log("Connected to cTrader!");
  });

  connection.on("error", (err) => {
    console.log("Error:", err.message);
  });

  connection.on("ProtoOAGetAccountListByAccessTokenRes", (payload) => {
    console.log("Account list received:", JSON.stringify(payload));
  });

  try {
    await connection.open();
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

  } catch (err) {
    console.log("Auth or connection failed:", err.message);
  }
}

start();

setInterval(() => {
  console.log("Alive at", new Date().toISOString());
}, 30000);