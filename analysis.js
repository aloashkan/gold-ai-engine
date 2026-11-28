function detectTrend(candles) {
  if (candles.length < 5) return "RANGE";

  let higherHighs = 0;
  let higherLows = 0;
  let lowerHighs = 0;
  let lowerLows = 0;

  for (let i = 2; i < candles.length; i++) {
    if (candles[i].high > candles[i - 1].high && candles[i - 1].high > candles[i - 2].high) {
      higherHighs++;
    }
    if (candles[i].low > candles[i - 1].low && candles[i - 1].low > candles[i - 2].low) {
      higherLows++;
    }
    if (candles[i].high < candles[i - 1].high && candles[i - 1].high < candles[i - 2].high) {
      lowerHighs++;
    }
    if (candles[i].low < candles[i - 1].low && candles[i - 1].low < candles[i - 2].low) {
      lowerLows++;
    }
  }

  if (higherHighs >= 2 && higherLows >= 1) return "BULLISH";
  if (lowerHighs >= 2 && lowerLows >= 1) return "BEARISH";
  return "RANGE";
}

function detectLiquiditySweep(candles, trend) {
  if (candles.length < 5) return false;

  const last = candles[candles.length - 1];
  const prev = candles[candles.length - 2];

  // Simple sweep detection
  if (trend === "BULLISH") {
    return last.low < prev.low && last.close > prev.low;
  }
  if (trend === "BEARISH") {
    return last.high > prev.high && last.close < prev.high;
  }
  return false;
}

function analyzeMarketStructure(candles, timeframe = "M5") {
  if (!candles || candles.length < 10) {
    return {
      signal: "NO TRADE",
      reason: "Not enough candles for analysis",
      timeframe,
    };
  }

  const trend = detectTrend(candles);
  const liquidityHunted = detectLiquiditySweep(candles, trend);
  const last = candles[candles.length - 1];

  let signal = "NO TRADE";
  let reason = "No confirmed liquidity setup";

  if (liquidityHunted && trend === "BULLISH") {
    signal = "BUY";
    reason = "Bullish structure with liquidity sweep confirmation";
  } else if (liquidityHunted && trend === "BEARISH") {
    signal = "SELL";
    reason = "Bearish structure with liquidity sweep confirmation";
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

  let finalSignal = "NO TRADE";
  let finalReason = "Liquidity rules not fully confirmed across timeframes";

  // Mandatory liquidity rules
  if (
    m30Analysis.trend === "BULLISH" &&
    m5Analysis.liquidityHunted &&
    m1Analysis.signal === "BUY"
  ) {
    finalSignal = "BUY";
    finalReason = "Bullish M30 + confirmed liquidity hunt on lower timeframes";
  } else if (
    m30Analysis.trend === "BEARISH" &&
    m5Analysis.liquidityHunted &&
    m1Analysis.signal === "SELL"
  ) {
    finalSignal = "SELL";
    finalReason = "Bearish M30 + confirmed liquidity hunt on lower timeframes";
  } else if (m30Analysis.trend === "RANGE") {
    finalReason = "M30 is ranging. Waiting for clear liquidity sweep and confirmation.";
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