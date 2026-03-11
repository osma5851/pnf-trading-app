import { PatternSignal, TrendState } from "./types";

export interface ScoredSignal extends PatternSignal {
  finalScore: number;
  trendBonus: number;
  rsBonus: number;
  execute: boolean;
}

const MINIMUM_SCORE = 6;

export function scoreSignals(
  signals: PatternSignal[],
  trendState: TrendState,
  rsOutperforming: boolean
): ScoredSignal[] {
  return signals.map((signal) => {
    let trendBonus = 0;
    let rsBonus = 0;

    if (signal.direction === "BUY") {
      if (trendState === "BULLISH") trendBonus = 1.5;
      else if (trendState === "BEARISH") trendBonus = -2.0;
      if (rsOutperforming) rsBonus = 1.5;
      else rsBonus = -1.5;
    } else {
      if (trendState === "BEARISH") trendBonus = 1.5;
      else if (trendState === "BULLISH") trendBonus = -2.0;
      if (!rsOutperforming) rsBonus = 1.5;
      else rsBonus = -1.5;
    }

    const finalScore = signal.score + trendBonus + rsBonus;

    return {
      ...signal,
      trendBonus,
      rsBonus,
      finalScore,
      confidence: finalScore >= 8 ? "HIGH" : finalScore >= 6 ? "MEDIUM" : "LOW",
      execute: finalScore >= MINIMUM_SCORE,
    };
  });
}
