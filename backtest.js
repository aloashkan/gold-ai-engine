const { analyzeScalping } = require("./strategies");

// Backtest with more statistics
async function runScalpingBacktest(candles) {
  if (!candles || candles.length < 50) {
    return { error: "Not enough candles for backtest" };
  }

  const results = [];
  let wins = 0;
  let losses = 0;
  let noTrades = 0;
  let buySignals = 0;
  let sellSignals = 0;
  let totalPips = 0;
  let maxAdverse = 0;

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

    if (signal.signal === "BUY") buySignals++;
    if (signal.signal === "SELL") sellSignals++;

    const entry = signal.entryPrice;
    const target = signal.takeProfit;
    let hit = false;
    let pips = 0;
    let adverse = 0;

    for (let j = i + 1; j < Math.min(i + 15, candles.length); j++) {
      if (signal.signal === "BUY") {
        adverse = Math.max(adverse, entry - candles[j].low);
        if (candles[j].high >= target) {
          hit = true;
          pips = 10;
          break;
        }
      }
      if (signal.signal === "SELL") {
        adverse = Math.max(adverse, candles[j].high - entry);
        if (candles[j].low <= target) {
          hit = true;
          pips = 10;
          break;
        }
      }
    }

    if (!hit) {
      pips = -5;
    }

    maxAdverse = Math.max(maxAdverse, adverse);

    if (hit) wins++;
    else losses++;

    totalPips += pips;

    results.push({
      index: i,
      signal: signal.signal,
      entry,
      target,
      result: hit ? "WIN" : "LOSS",
      pips,
      adverse: Number(adverse.toFixed(2)),
      reason: signal.reason,
    });
  }

  const totalSignals = wins + losses;
  const winRate = totalSignals > 0 ? ((wins / totalSignals) * 100).toFixed(1) : 0;

  return {
    totalCandles: candles.length,
    signals: totalSignals,
    buySignals,
    sellSignals,
    wins,
    losses,
    noTrades,
    winRate: `${winRate}%`,
    totalPips,
    averagePips: totalSignals > 0 ? (totalPips / totalSignals).toFixed(2) : 0,
    maxAdverseExcursion: Number(maxAdverse.toFixed(2)),
    sampleResults: results.slice(-5),
  };
}

module.exports = { runScalpingBacktest };