function findSwings(candles, lookback = 3) {
  const swings = { highs: [], lows: [] };
  for (let i = lookback; i < candles.length - lookback; i++) {
    const isHigh = candles.slice(i - lookback, i + lookback + 1).every(
      (c, idx) => idx === lookback || c.high <= candles[i].high
    );
    const isLow = candles.slice(i - lookback, i + lookback + 1).every(
      (c, idx) => idx === lookback || c.low >= candles[i].low
    );
    if (isHigh) swings.highs.push({ index: i, price: candles[i].high });
    if (isLow) swings.lows.push({ index: i, price: candles[i].low });
  }
  return swings;
}

function detectTrend(candles) {
  if (candles.length < 8) return "RANGE";

  const swings = findSwings(candles);
  if (swings.highs.length < 2 || swings.lows.length < 2) return "RANGE";

  const lastHigh = swings.highs[swings.highs.length - 1];
  const prevHigh = swings.highs[swings.highs.length - 2];
  const lastLow = swings.lows[swings.lows.length - 1];
  const prevLow = swings.lows[swings.lows.length - 2];

  if (lastHigh.price > prevHigh.price && lastLow.price > prevLow.price) {
    return "BULLISH";
  }
  if (lastHigh.price < prevHigh.price && lastLow.price < prevLow.price) {
    return "BEARISH";
  }
  return "RANGE";
}

function detectLiquiditySweep(candles, trend) {
  if (candles.length < 6) return false;

  const last = candles[candles.length - 1];
  const swings = findSwings(candles);

  if (trend === "BULLISH" && swings.lows.length > 0) {
    const recentLow = swings.lows[swings.lows.length - 1].price;
    return last.low < recentLow && last.close > recentLow;
  }
  if (trend === "BEARISH" && swings.highs.length > 0) {
    const recentHigh = swings.highs[swings.highs.length - 1].price;
    return last.high > recentHigh && last.close < recentHigh;
  }
  return false;
}

function detectBOS(candles, trend) {
  if (candles.length < 5) return false;
  const last = candles[candles.length - 1];
  const swings = findSwings(candles);

  if (trend === "BULLISH" && swings.highs.length > 0) {
    return last.close > swings.highs[swings.highs.length - 1].price;
  }
  if (trend === "BEARISH" && swings.lows.length > 0) {
    return last.close < swings.lows[swings.lows.length - 1].price;
  }
  return false;
}

function detectCHoCH(candles, trend) {
  if (candles.length < 8) return false;
  const swings = findSwings(candles);

  if (trend === "BULLISH" && swings.lows.length >= 2) {
    return swings.lows[swings.lows.length - 1].price < swings.lows[swings.lows.length - 2].price;
  }
  if (trend === "BEARISH" && swings.highs.length >= 2) {
    return swings.highs[swings.highs.length - 1].price > swings.highs[swings.highs.length - 2].price;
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
  const bos = detectBOS(candles, trend);
  const choch = detectCHoCH(candles, trend);
  const last = candles[candles.length - 1];

  let signal = "NO TRADE";
  let reason = "No confirmed liquidity setup";

  if (liquidityHunted && trend === "BULLISH" && bos && !choch) {
    signal = "BUY";
    reason = "Bullish structure + liquidity sweep + BOS (no CHoCH)";
  } else if (liquidityHunted && trend === "BEARISH" && bos && !choch) {
    signal = "SELL";
    reason = "Bearish structure + liquidity sweep + BOS (no CHoCH)";
  } else if (choch) {
    reason = "Change of Character detected. Structure may be shifting.";
  }

  return {
    signal,
    reason,
    timeframe,
    trend,
    liquidityHunted,
    bos,
    choch,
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

  if (
    m30Analysis.trend === "BULLISH" &&
    m5Analysis.liquidityHunted &&
    m1Analysis.signal === "BUY" &&
    !m30Analysis.choch
  ) {
    finalSignal = "BUY";
    finalReason = "Bullish M30 + confirmed liquidity + BOS on lower timeframes";
  } else if (
    m30Analysis.trend === "BEARISH" &&
    m5Analysis.liquidityHunted &&
    m1Analysis.signal === "SELL" &&
    !m30Analysis.choch
  ) {
    finalSignal = "SELL";
    finalReason = "Bearish M30 + confirmed liquidity + BOS on lower timeframes";
  } else if (m30Analysis.trend === "RANGE") {
    finalReason = "M30 is ranging. Waiting for clear liquidity sweep and confirmation.";
  } else if (m30Analysis.choch) {
    finalReason = "M30 showing Change of Character. Waiting for clearer structure.";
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