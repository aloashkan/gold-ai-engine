function analyzeMarketStructure(candles, timeframe = "M5") {
  if (!candles || candles.length < 10) {
    return {
      signal: "NO TRADE",
      reason: "Not enough candles for analysis",
      timeframe,
    };
  }

  const last = candles[candles.length - 1];
  const prev = candles[candles.length - 2];

  // Simple structure detection (placeholder)
  let trend = "RANGE";
  if (last.close > prev.high && last.close > candles[candles.length - 5].close) {
    trend = "BULLISH";
  } else if (last.close < prev.low && last.close < candles[candles.length - 5].close) {
    trend = "BEARISH";
  }

  // Placeholder liquidity logic
  let liquidityHunted = false;
  if (trend === "BULLISH" && last.low < prev.low) {
    liquidityHunted = true;
  }
  if (trend === "BEARISH" && last.high > prev.high) {
    liquidityHunted = true;
  }

  let signal = "NO TRADE";
  let reason = "No confirmed liquidity setup";

  if (liquidityHunted && trend === "BULLISH") {
    signal = "BUY";
    reason = "Bullish structure with potential liquidity sweep";
  } else if (liquidityHunted && trend === "BEARISH") {
    signal = "SELL";
    reason = "Bearish structure with potential liquidity sweep";
  }

  return {
    signal,
    reason,
    timeframe,
    trend,
    liquidityHunted,
    lastClose: last.close,
  };
}

function analyzeMultiTimeframe(m30, m15, m5, m1) {
  const m30Analysis = analyzeMarketStructure(m30, "M30");
  const m15Analysis = analyzeMarketStructure(m15, "M15");
  const m5Analysis = analyzeMarketStructure(m5, "M5");
  const m1Analysis = analyzeMarketStructure(m1, "M1");

  // Mandatory liquidity rules placeholder
  let finalSignal = "NO TRADE";
  let finalReason = "Liquidity rules not fully confirmed across timeframes";

  if (
    m30Analysis.trend === "BULLISH" &&
    m5Analysis.liquidityHunted &&
    m1Analysis.signal === "BUY"
  ) {
    finalSignal = "BUY";
    finalReason = "Bullish M30 + confirmed liquidity on lower timeframes";
  } else if (
    m30Analysis.trend === "BEARISH" &&
    m5Analysis.liquidityHunted &&
    m1Analysis.signal === "SELL"
  ) {
    finalSignal = "SELL";
    finalReason = "Bearish M30 + confirmed liquidity on lower timeframes";
  }

  return {
    finalSignal,
    finalReason,
    m30: m30Analysis,
    m15: m15Analysis,
    m5: m5Analysis,
    m1: m1Analysis,
  };
}

module.exports = { analyzeMarketStructure, analyzeMultiTimeframe };