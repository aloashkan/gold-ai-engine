const { analyzeMultiTimeframe } = require("./analysis");

// Strategy A: News Trading (Improved Skeleton)
function analyzeNewsTrading(newsEvent, m30, m15, m5, m1) {
  const analysis = analyzeMultiTimeframe(m30, m15, m5, m1);

  const initialDirection = analysis.finalSignal;
  const entryPrice = analysis.m1.lastClose || null;

  return {
    strategy: "NEWS",
    newsEvent: newsEvent || "Unknown",
    releaseTime: "Not set",
    m30Trend: analysis.m30.trend,
    m15Liquidity: analysis.m15.liquidityHunted ? "Hunted" : "Not confirmed",
    m5Confirmation: analysis.m5.liquidityHunted ? "Confirmed" : "Waiting",
    m1Structure: analysis.m1.trend,
    initialDirection,
    entryPrice,
    expectedFirstMovement: initialDirection === "BUY" ? "Up" : initialDirection === "SELL" ? "Down" : "Unclear",
    firstLiquidityTarget: entryPrice ? (initialDirection === "BUY" ? entryPrice + 5 : entryPrice - 5) : null,
    stopLoss: "Not used for news prediction",
    analysisConfidence: analysis.m5.liquidityHunted ? "Medium" : "Low",
    reason: analysis.finalReason,
    ready: initialDirection !== "NO TRADE",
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

// Improved order execution skeleton
async function executeScalpingOrder(connection, accountId, signal, symbolId, lotSize = 0.01) {
  const validation = {
    hasConnection: !!connection,
    hasAccountId: !!accountId,
    hasSymbolId: !!symbolId,
    hasValidSignal: signal && signal.signal && signal.signal !== "NO TRADE",
    hasValidLotSize: lotSize > 0 && lotSize <= 10,
  };

  if (!validation.hasConnection || !validation.hasAccountId || !validation.hasSymbolId || !validation.hasValidSignal || !validation.hasValidLotSize) {
    console.log("Order skipped:", validation);
    return {
      success: false,
      reason: "Missing or invalid required data",
      validation,
    };
  }

  console.log("=== SCALPING ORDER SKELETON ===");
  console.log("Account ID:", accountId);
  console.log("Symbol ID:", symbolId);
  console.log("Signal:", signal.signal);
  console.log("Entry Price:", signal.entryPrice);
  console.log("Take Profit:", signal.takeProfit);
  console.log("Lot Size:", lotSize);
  console.log("Reason:", signal.reason);
  console.log("M30 Trend:", signal.m30Trend);
  console.log("Confidence:", signal.confidence || "Not set");
  console.log("===============================");

  return {
    success: true,
    message: "Order skeleton ready (no real trade sent yet)",
    signal: signal.signal,
    entryPrice: signal.entryPrice,
    takeProfit: signal.takeProfit,
    lotSize,
    accountId,
    symbolId,
    readyForRealTrade: false,
  };
}

module.exports = { analyzeNewsTrading, analyzeScalping, executeScalpingOrder };