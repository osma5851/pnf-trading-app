import { OHLCV, PnFChart, PnFColumn, Direction, BoxMethod } from "./types";
import { getBoxSize } from "./box-size";

function roundToBox(price: number, boxSize: number, direction: "up" | "down"): number {
  if (direction === "up") return Math.ceil(price / boxSize) * boxSize;
  return Math.floor(price / boxSize) * boxSize;
}

export function buildPnFChart(
  data: OHLCV[],
  method: BoxMethod = "traditional",
  reversal = 3,
  options?: { pct?: number; fixed?: number }
): PnFChart {
  if (!data.length) throw new Error("No data provided");

  const firstPrice = data[0].close;
  const boxSize = getBoxSize(firstPrice, method, options);

  const columns: PnFColumn[] = [];
  let direction: Direction = "X";
  let currentLevel = roundToBox(firstPrice, boxSize, "up");

  const createColumn = (dir: Direction, startPrice: number, date: string, idx: number): PnFColumn => ({
    direction: dir,
    boxes: [startPrice],
    top: startPrice,
    bottom: startPrice,
    columnIndex: idx,
    date,
  });

  let currentCol = createColumn("X", currentLevel, data[0].date, 0);

  for (const bar of data.slice(1)) {
    const { high, low, date } = bar;

    if (direction === "X") {
      const newHigh = roundToBox(high, boxSize, "down");
      if (newHigh >= currentCol.top + boxSize) {
        // Extend X
        let lvl = currentCol.top + boxSize;
        while (lvl <= newHigh) {
          currentCol.boxes.push(lvl);
          currentCol.top = lvl;
          lvl += boxSize;
        }
      } else {
        const reversalLevel = roundToBox(low, boxSize, "up");
        if (reversalLevel <= currentCol.top - reversal * boxSize) {
          // Reverse to O
          columns.push({ ...currentCol });
          direction = "O";
          const oStart = currentCol.top - boxSize;
          currentCol = createColumn("O", oStart, date, columns.length);
          let lvl = oStart - boxSize;
          while (lvl >= reversalLevel) {
            currentCol.boxes.push(lvl);
            currentCol.bottom = lvl;
            lvl -= boxSize;
          }
        }
      }
    } else {
      const newLow = roundToBox(low, boxSize, "up");
      if (newLow <= currentCol.bottom - boxSize) {
        // Extend O
        let lvl = currentCol.bottom - boxSize;
        while (lvl >= newLow) {
          currentCol.boxes.push(lvl);
          currentCol.bottom = lvl;
          lvl -= boxSize;
        }
      } else {
        const reversalLevel = roundToBox(high, boxSize, "down");
        if (reversalLevel >= currentCol.bottom + reversal * boxSize) {
          // Reverse to X
          columns.push({ ...currentCol });
          direction = "X";
          const xStart = currentCol.bottom + boxSize;
          currentCol = createColumn("X", xStart, date, columns.length);
          let lvl = xStart + boxSize;
          while (lvl <= reversalLevel) {
            currentCol.boxes.push(lvl);
            currentCol.top = lvl;
            lvl += boxSize;
          }
        }
      }
    }
  }
  columns.push({ ...currentCol });

  return { columns, boxSize, reversal, method, currentColumn: currentCol };
}
