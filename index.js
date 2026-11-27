console.log("Gold AI Engine is running!");
console.log("Client ID loaded:", process.env.CTRADER_CLIENT_ID ? "Yes" : "No");

setInterval(() => {
  console.log("Alive at", new Date().toISOString());
}, 30000);
