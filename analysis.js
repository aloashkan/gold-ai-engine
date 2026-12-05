function findSwings(candles, lookback = 3) {
  if (!candles || candles.length < lookback * 2 + 1) return [];

  const swings = [];
  for (let i = lookback; i < candles.length - lookback; i++) {
    const current = candles[i];
    let isHigh = true;
    let isLow = true;

    for (let j = 1; j <= lookback; j++) {
      if (candles[i - j].high >= current.high || candles[i + j].high >= current.high) {
        isHigh = false;
      }
      if (candles[i - j].low <= current.low || candles[i + j].low <= current.low) {
        isLow = false;
      }
    }

    if (isHigh) swings.push({ type: "high", index: i, price: current.high });
    if (isLow) swings.push({ type: "low", index: i, price: current.low });
  }
  return swings;
}

function detectTrend(swings) {
  if (swings.length < 4) return "RANGE";

  const highs = swings.filter(s => s.type === "high").slice(-3);
  const lows = swings.filter(s => s.type === "low").slice(-3);

  if (highs.length >= 2 && lows.length >= 2) {
    const higherHighs = highs[highs.length - 1].price > highs[highs.length - 2].price;
    const higherLows = lows[lows.length - 1].price > lows[lows.length - 2].price;
    const lowerHighs = highs[highs.length - 1].price < highs[highs.length - 2].price;
    const lowerLows = lows[lows.length - 1].price < lows[lows.length - 2].price;

    if (higherHighs && higherLows) return "BULLISH";
    if (lowerHighs && lowerLows) return "BEARISH";
  }
  return "RANGE";
}

function detectLiquiditySweep(candles, swings) {
  if (!candles || candles.length < 5 || swings.length === 0) return false;

  const lastCandle = candles[candles.length - 1];
  const recentSwings = swings.slice(-6);

  for (const swing of recentSwings) {
    if (swing.type === "high" && lastCandle.high > swing.price && lastCandle.close < swing.price) {
      return true;
    }
    if (swing.type === "low" && lastCandle.low < swing.price && lastCandle.close > swing.price) {
      return true;
    }
  }
  return false;
}

function detectBOS(candles, swings, trend) {
  if (swings.length < 2 || candles.length < 3) return false;

  const lastClose = candles[candles.length - 1].close;
  const recentHighs = swings.filter(s => s.type === "high").slice(-2);
  const recentLows = swings.filter(s => s.type === "low").slice(-2);

  if (trend === "BULLISH" && recentHighs.length > 0) {
    return lastClose > recentHighs[recentHighs.length - 1].price;
  }
  if (trend === "BEARISH" && recentLows.length > 0) {
    return lastClose < recentLows[recentLows.length - 1].price;
  }
  return false;
}

function detectCHoCH(candles, swings, trend) {
  if (swings.length < 2 || candles.length < 3) return false;

  const lastClose = candles[candles.length - 1].close;
  const recentHighs = swings.filter(s => s.type === "high").slice(-2);
  const recentLows = swings.filter(s => s.type === "low").slice(-2);

  if (trend === "BULLISH" && recentLows.length > 0) {
    return lastClose < recentLows[recentLows.length - 1].price;
  }
  if (trend === "BEARISH" && recentHighs.length > 0) {
    return lastClose > recentHighs[recentHighs.length - 1].price;
  }
  return false;
}

function analyzeMarketStructure(candles, timeframe = "M1") {
  if (!candles || candles.length < 10) {
    return {
      signal: "NO TRADE",
      reason: "Not enough candles",
      timeframe,
      trend: "RANGE",
      liquidityHunted: false,
      bos: false,
      choch: false,
      lastClose: null,
    };
  }

  const swings = findSwings(candles);
  const trend = detectTrend(swings);
  const liquidityHunted = detectLiquiditySweep(candles, swings);
  const bos = detectBOS(candles, swings, trend);
  const choch = detectCHoCH(candles, swings, trend);
  const lastClose = candles[candles.length - 1].close;

  let signal = "NO TRADE";
  let reason = "No confirmed liquidity setup";

  if (liquidityHunted && bos) {
    if (trend === "BULLISH") {
      signal = "BUY";
      reason = "Liquidity sweep + BOS in bullish structure";
    } else if (trend === "BEARISH") {
      signal = "SELL";
      reason = "Liquidity sweep + BOS in bearish structure";
    }
  } else if (choch) {
    reason = "CHoCH detected, waiting for confirmation";
  }

  return {
    signal,
    reason,
    timeframe,
    trend,
    liquidityHunted,
    bos,
    choch,
    lastClose,
    swingCount: swings.length,
  };
}

function analyzeMultiTimeframe(m30, m15, m5, m1) {
  const analysis = {
    m30: analyzeMarketStructure(m30, "M30"),
    m15: analyzeMarketStructure(m15, "M15"),
    m5: analyzeMarketStructure(m5, "M5"),
    m1: analyzeMarketStructure(m1, "M1"),
  };

  let finalSignal = "NO TRADE";
  let finalReason = "M30 is ranging. Waiting for clear liquidity sweep and confirmation.";

  if (analysis.m30.trend === "BULLISH" && analysis.m5.liquidityHunted && analysis.m1.signal === "BUY") {
    finalSignal = "BUY";
    finalReason = "M30 bullish + M5 liquidity hunt + M1 confirmation";
  } else if (analysis.m30.trend === "BEARISH" && analysis.m5.liquidityHunted && analysis.m1.signal === "SELL") {
    finalSignal = "SELL";
    finalReason = "M30 bearish + M5 liquidity hunt + M1 confirmation";
  } else if (analysis.m30.trend !== "RANGE") {
    finalReason = `M30 is ${analysis.m30.trend}. Waiting for clear liquidity sweep and confirmation.`;
  }

  return {
    finalSignal,
    finalReason,
    ...analysis,
  };
}

module.exports = { analyzeMarketStructure, analyzeMultiTimeframe };