const { analyzeScalping } = require("./strategies");

async function runScalpingBacktest(candles) {
  if (!candles || candles.length < 40) {
    return { error: "Not enough candles for backtest" };
  }

  let signals = 0;
  let buySignals = 0;
  let sellSignals = 0;
  let wins = 0;
  let losses = 0;
  let noTrades = 0;
  let totalPips = 0;
  let maxAdverseExcursion = 0;
  const results = [];

  for (let i = 30; i < candles.length - 10; i++) {
    const m30 = candles.slice(Math.max(0, i - 30), i);
    const m15 = candles.slice(Math.max(0, i - 15), i);
    const m5 = candles.slice(Math.max(0, i - 5), i);
    const m1 = candles.slice(Math.max(0, i - 1), i + 1);

    const signal = analyzeScalping(m30, m15, m5, m1);

    if (signal.signal === "NO TRADE") {
      noTrades++;
      continue;
    }

    signals++;
    if (signal.signal === "BUY") buySignals++;
    if (signal.signal === "SELL") sellSignals++;

    const entry = signal.entryPrice;
    const target = signal.takeProfit;
    let result = "LOSS";
    let pips = 0;
    let maxAdverse = 0;

    for (let j = i + 1; j < Math.min(i + 10, candles.length); j++) {
      const candle = candles[j];

      if (signal.signal === "BUY") {
        const adverse = entry - candle.low;
        if (adverse > maxAdverse) maxAdverse = adverse;

        if (candle.high >= target) {
          result = "WIN";
          pips = 10;
          break;
        }
      } else if (signal.signal === "SELL") {
        const adverse = candle.high - entry;
        if (adverse > maxAdverse) maxAdverse = adverse;

        if (candle.low <= target) {
          result = "WIN";
          pips = 10;
          break;
        }
      }
    }

    if (result === "WIN") wins++;
    else losses++;

    totalPips += pips;
    if (maxAdverse > maxAdverseExcursion) maxAdverseExcursion = maxAdverse;

    results.push({
      index: i,
      signal: signal.signal,
      entry,
      target,
      result,
      pips,
      maxAdverse: Number(maxAdverse.toFixed(2)),
    });
  }

  const winRate = signals > 0 ? ((wins / signals) * 100).toFixed(1) : 0;
  const avgPips = signals > 0 ? (totalPips / signals).toFixed(2) : 0;

  return {
    totalCandles: candles.length,
    signals,
    buySignals,
    sellSignals,
    wins,
    losses,
    noTrades,
    winRate: winRate + "%",
    totalPips,
    averagePips: avgPips,
    maxAdverseExcursion: Number(maxAdverseExcursion.toFixed(2)),
    sampleResults: results.slice(-5),
  };
}

module.exports = { runScalpingBacktest };