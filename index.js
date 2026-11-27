const WebSocket = require('ws');
const protobuf = require('protobufjs');

console.log("Gold AI Engine is running!");
console.log("Client ID loaded:", process.env.CTRADER_CLIENT_ID ? "Yes" : "No");
console.log("Client Secret loaded:", process.env.CTRADER_CLIENT_SECRET ? "Yes" : "No");
console.log("Protobuf library loaded: Yes");

function connect() {
  const ws = new WebSocket('wss://demo.ctraderapi.com:5035');

  ws.on('open', () => {
    console.log("WebSocket connected to cTrader demo server!");
    console.log("Sending application auth request...");
    // Auth message will be added in next step
  });

  ws.on('message', (data) => {
    console.log("Received message from cTrader, length:", data.length);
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