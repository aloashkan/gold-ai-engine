const { analyzeMultiTimeframe } = require("./analysis");

// Strategy A: News Trading (Skeleton)
function analyzeNewsTrading(newsEvent, m30, m15, m5, m1) {
  const analysis = analyzeMultiTimeframe(m30, m15, m5, m1);

  return {
    strategy: "NEWS",
    event: newsEvent || "Unknown",
    signal: analysis.finalSignal,
    reason: analysis.finalReason,
    m30Trend: analysis.m30.trend,
    ready: analysis.finalSignal !== "NO TRADE",
  };
}

// Strategy B: 10-Pip Liquidity Scalping (Skeleton)
function analyzeScalping(m30, m15, m5, m1) {
  const analysis = analyzeMultiTimeframe(m30, m15, m5, m1);

  if (analysis.finalSignal === "NO TRADE") {
    return {
      strategy: "SCALPING",
      signal: "NO TRADE",
      reason: analysis.finalReason,
    };
  }

  const lastClose = analysis.m1.lastClose || 0;
  const targetPips = 10;
  const pipSize = 0.1; // XAUUSD typical pip size (adjust if needed)

  const entryPrice = lastClose;
  const takeProfit = analysis.finalSignal === "BUY"
    ? entryPrice + (targetPips * pipSize)
    : entryPrice - (targetPips * pipSize);

  return {
    strategy: "SCALPING",
    signal: analysis.finalSignal,
    entryPrice,
    takeProfit,
    targetPips,
    stopLoss: "NOT USED",
    reason: analysis.finalReason,
    m30Trend: analysis.m30.trend,
    liquidityHunted: analysis.m5.liquidityHunted,
  };
}

// Placeholder for future order execution
async function executeScalpingOrder(connection, accountId, signal, symbolId) {
  if (!connection || !accountId || !symbolId) {
    console.log("Cannot execute order: missing connection, account or symbol");
    return false;
  }

  console.log("Order execution skeleton ready for:", signal.signal, "at", signal.entryPrice);
  // Real order code (ProtoOANewOrderReq) will be added after Access Token is available
  return true;
}

module.exports = { analyzeNewsTrading, analyzeScalping, executeScalpingOrder };
