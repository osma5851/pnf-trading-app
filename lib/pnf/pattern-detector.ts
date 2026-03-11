import { PnFColumn, PatternSignal } from "./types";

export function detectPatterns(columns: PnFColumn[], boxSize: number): PatternSignal[] {
  const signals: PatternSignal[] = [];

  for (let i = 4; i < columns.length; i++) {
    const col = columns[i];

    // Double Top Buy
    if (i >= 2 && col.direction === "X") {
      const prev2X = columns[i - 2];
      if (prev2X.direction === "X" && col.top > prev2X.top) {
        signals.push({
          type: "DOUBLE_TOP_BUY",
          direction: "BUY",
          columnIndex: i,
          price: col.top,
          score: 3,
          stop: columns[i - 1].bottom - boxSize,
          verticalTarget: col.bottom + col.boxes.length * boxSize * 3,
          horizontalTarget: col.bottom + i * boxSize * 3,
          confidence: "MEDIUM",
        });
      }
    }

    // Triple Top Buy
    if (i >= 4 && col.direction === "X") {
      const c2 = columns[i - 2];
      const c4 = columns[i - 4];
      if (c2.direction === "X" && c4.direction === "X") {
        if (col.top > c2.top && col.top > c4.top) {
          signals.push({
            type: "TRIPLE_TOP_BUY",
            direction: "BUY",
            columnIndex: i,
            price: col.top,
            score: 5,
            stop: Math.min(columns[i - 1].bottom, columns[i - 3].bottom) - boxSize,
            verticalTarget: col.bottom + col.boxes.length * boxSize * 3,
            horizontalTarget: col.bottom + i * boxSize * 3,
            confidence: "HIGH",
          });
        }
      }
    }

    // Double Bottom Sell
    if (i >= 2 && col.direction === "O") {
      const prev2O = columns[i - 2];
      if (prev2O.direction === "O" && col.bottom < prev2O.bottom) {
        signals.push({
          type: "DOUBLE_BOTTOM_SELL",
          direction: "SELL",
          columnIndex: i,
          price: col.bottom,
          score: 3,
          stop: columns[i - 1].top + boxSize,
          verticalTarget: col.top - col.boxes.length * boxSize * 3,
          horizontalTarget: col.top - i * boxSize * 3,
          confidence: "MEDIUM",
        });
      }
    }

    // High Pole Warning (Bearish)
    if (col.direction === "O" && i >= 1) {
      const prevX = columns[i - 1];
      if (prevX.direction === "X") {
        const rise = prevX.top - prevX.bottom;
        const retracement = prevX.top - col.bottom;
        if (rise >= 3 * boxSize && retracement >= rise * 0.5) {
          signals.push({
            type: "HIGH_POLE_WARNING",
            direction: "SELL",
            columnIndex: i,
            price: col.bottom,
            score: 4,
            stop: prevX.top + boxSize,
            verticalTarget: col.bottom - rise,
            horizontalTarget: col.bottom - i * boxSize,
            confidence: "MEDIUM",
          });
        }
      }
    }

    // Bullish Catapult (simplified)
    if (i >= 6 && col.direction === "X") {
      const c2 = columns[i - 2];
      const c4 = columns[i - 4];
      const c6 = columns[i - 6];
      if (c2.direction === "X" && c4.direction === "X" && c6.direction === "X") {
        if (col.top > Math.max(c2.top, c4.top, c6.top)) {
          signals.push({
            type: "BULLISH_CATAPULT",
            direction: "BUY",
            columnIndex: i,
            price: col.top,
            score: 8,
            stop: columns[i - 1].bottom - boxSize,
            verticalTarget: col.bottom + col.boxes.length * boxSize * 3 * 1.5,
            horizontalTarget: col.bottom + i * boxSize * 3 * 1.5,
            confidence: "HIGH",
          });
        }
      }
    }
  }

  return signals;
}
