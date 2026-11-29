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

// Strategy B: 10-Pip Liquidity Scalping (Improved Skeleton)
function analyzeScalping(m30, m15, m5, m1) {
  const analysis = analyzeMultiTimeframe(m30, m15, m5, m1);

  if (analysis.finalSignal === "NO TRADE") {
    return {
      strategy: "SCALPING",
      signal: "NO TRADE",
      reason: analysis.finalReason,
      m30Trend: analysis.m30.trend,
    };
  }

  const lastClose = analysis.m1.lastClose || 0;
  const targetPips = 10;
  const pipSize = 0.1;

  const entryPrice = lastClose;
  const takeProfit = analysis.finalSignal === "BUY"
    ? entryPrice + (targetPips * pipSize)
    : entryPrice - (targetPips * pipSize);

  return {
    strategy: "SCALPING",
    signal: analysis.finalSignal,
    entryPrice: Number(entryPrice.toFixed(2)),
    takeProfit: Number(takeProfit.toFixed(2)),
    target: "10 PIPS",
    stopLoss: "NOT USED",
    m30Trend: analysis.m30.trend,
    m15Liquidity: analysis.m15.liquidityHunted ? "Hunted" : "Not confirmed",
    m5Confirmation: analysis.m5.liquidityHunted ? "Confirmed" : "Waiting",
    m1Confirmation: analysis.m1.signal,
    liquidityHuntType: analysis.m5.liquidityHunted ? "Sweep" : "None",
    reason: analysis.finalReason,
    confidence: analysis.m5.liquidityHunted && analysis.m1.signal !== "NO TRADE" ? "Medium" : "Low",
  };
}

// Placeholder for future order execution
async function executeScalpingOrder(connection, accountId, signal, symbolId) {
  if (!connection || !accountId || !symbolId || signal.signal === "NO TRADE") {
    console.log("Cannot execute order: missing data or NO TRADE");
    return false;
  }

  console.log("Order execution skeleton ready:");
  console.log("Signal:", signal.signal);
  console.log("Entry:", signal.entryPrice);
  console.log("TP:", signal.takeProfit);

  // Real ProtoOANewOrderReq will be added after Access Token is available
  return true;
}

module.exports = { analyzeNewsTrading, analyzeScalping, executeScalpingOrder };