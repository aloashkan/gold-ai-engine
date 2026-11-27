const WebSocket = require('ws');

console.log("Gold AI Engine is running!");
console.log("Client ID loaded:", process.env.CTRADER_CLIENT_ID ? "Yes" : "No");
console.log("Client Secret loaded:", process.env.CTRADER_CLIENT_SECRET ? "Yes" : "No");
console.log("WebSocket library loaded: Yes");

setInterval(() => {
  console.log("Alive at", new Date().toISOString());
}, 30000);
