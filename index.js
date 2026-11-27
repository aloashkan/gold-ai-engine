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

  connection.on("ProtoOAApplicationAuthRes", (payload) => {
    console.log("Application auth response received:", JSON.stringify(payload));
  });

  try {
    await connection.open();
    console.log("Connection opened, sending auth...");

    await connection.sendCommand("ProtoOAApplicationAuthReq", {
      clientId: process.env.CTRADER_CLIENT_ID,
      clientSecret: process.env.CTRADER_CLIENT_SECRET,
    });

    console.log("Application auth request sent successfully!");
  } catch (err) {
    console.log("Auth or connection failed:", err.message);
  }
}

start();

setInterval(() => {
  console.log("Alive at", new Date().toISOString());
}, 30000);