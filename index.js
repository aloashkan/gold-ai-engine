const { CTraderConnection } = require("@max89701/ctrader-layer");

console.log("Gold AI Engine is running!");
console.log("Client ID loaded:", process.env.CTRADER_CLIENT_ID ? "Yes" : "No");
console.log("Client Secret loaded:", process.env.CTRADER_CLIENT_SECRET ? "Yes" : "No");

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

  try {
    await connection.open();
    console.log("Connection opened, ready for auth...");
  } catch (err) {
    console.log("Failed to connect:", err.message);
  }
}

start();

setInterval(() => {
  console.log("Alive at", new Date().toISOString());
}, 30000);