const WebSocket = require('ws');

console.log("Gold AI Engine is running!");
console.log("Client ID loaded:", process.env.CTRADER_CLIENT_ID ? "Yes" : "No");
console.log("Client Secret loaded:", process.env.CTRADER_CLIENT_SECRET ? "Yes" : "No");

function connect() {
  const ws = new WebSocket('wss://demo.ctraderapi.com:5035');

  ws.on('open', () => {
    console.log("WebSocket connected to cTrader demo server!");
  });

  ws.on('error', (err) => {
    console.log("WebSocket error:", err.message);
  });

  ws.on('close', () => {
    console.log("WebSocket closed, reconnecting in 5 seconds...");
    setTimeout(connect, 5000);
  });
}

connect();

setInterval(() => {
  console.log("Alive at", new Date().toISOString());
}, 30000);