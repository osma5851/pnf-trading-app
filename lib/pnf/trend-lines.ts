import { PnFColumn, TrendState } from "./types";

export interface TrendLine {
  type: "BSL" | "BRL";
  anchorColumnIndex: number;
  anchorPrice: number;
  currentValue: number;
}

export function calculateTrendLines(columns: PnFColumn[], boxSize: number): {
  bsl: TrendLine | null;
  brl: TrendLine | null;
  trendState: TrendState;
} {
  if (columns.length < 3) return { bsl: null, brl: null, trendState: "NEUTRAL" };

  // Find lowest O-column bottom for BSL
  let lowestO = Infinity;
  let lowestOIdx = 0;
  for (let i = 0; i < columns.length; i++) {
    if (columns[i].direction === "O" && columns[i].bottom < lowestO) {
      lowestO = columns[i].bottom;
      lowestOIdx = i;
    }
  }

  // Find highest X-column top for BRL
  let highestX = -Infinity;
  let highestXIdx = 0;
  for (let i = 0; i < columns.length; i++) {
    if (columns[i].direction === "X" && columns[i].top > highestX) {
      highestX = columns[i].top;
      highestXIdx = i;
    }
  }

  const lastCol = columns[columns.length - 1];
  const bslValue = lowestO + (columns.length - 1 - lowestOIdx) * boxSize;
  const brlValue = highestX - (columns.length - 1 - highestXIdx) * boxSize;

  const bsl: TrendLine = {
    type: "BSL",
    anchorColumnIndex: lowestOIdx,
    anchorPrice: lowestO,
    currentValue: bslValue,
  };

  const brl: TrendLine = {
    type: "BRL",
    anchorColumnIndex: highestXIdx,
    anchorPrice: highestX,
    currentValue: brlValue,
  };

  const lastPrice = lastCol.direction === "X" ? lastCol.top : lastCol.bottom;
  let trendState: TrendState = "NEUTRAL";
  if (lastPrice > bslValue) trendState = "BULLISH";
  else if (lastPrice < brlValue) trendState = "BEARISH";

  return { bsl, brl, trendState };
}
