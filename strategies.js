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

// Strategy B: 10-Pip Liquidity Scalping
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

// Improved order execution skeleton (still safe - no real order yet)
async function executeScalpingOrder(connection, accountId, signal, symbolId) {
  if (!connection || !accountId || !symbolId) {
    console.log("Order skipped: missing connection, accountId or symbolId");
    return { success: false, reason: "Missing required data" };
  }

  if (!signal || signal.signal === "NO TRADE") {
    console.log("Order skipped: signal is NO TRADE");
    return { success: false, reason: "NO TRADE signal" };
  }

  console.log("=== SCALPING ORDER SKELETON ===");
  console.log("Account ID:", accountId);
  console.log("Symbol ID:", symbolId);
  console.log("Signal:", signal.signal);
  console.log("Entry Price:", signal.entryPrice);
  console.log("Take Profit:", signal.takeProfit);
  console.log("Reason:", signal.reason);
  console.log("M30 Trend:", signal.m30Trend);
  console.log("===============================");

  // Real order execution (ProtoOANewOrderReq) will be activated after Access Token is available
  return {
    success: true,
    message: "Order skeleton executed (no real trade sent)",
    signal: signal.signal,
    entryPrice: signal.entryPrice,
    takeProfit: signal.takeProfit,
  };
}

module.exports = { analyzeNewsTrading, analyzeScalping, executeScalpingOrder };