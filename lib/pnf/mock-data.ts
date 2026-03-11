import { OHLCV } from "./types";

export function generateMockData(days = 200): OHLCV[] {
  const data: OHLCV[] = [];
  let price = 100;
  const startDate = new Date("2024-01-01");

  for (let i = 0; i < days; i++) {
    const date = new Date(startDate);
    date.setDate(startDate.getDate() + i);
    const change = (Math.random() - 0.48) * 3;
    const open = price;
    const close = Math.max(10, price + change);
    const high = Math.max(open, close) + Math.random() * 1.5;
    const low = Math.min(open, close) - Math.random() * 1.5;
    data.push({
      date: date.toISOString().split("T")[0],
      open: +open.toFixed(2),
      high: +high.toFixed(2),
      low: +Math.max(0.01, low).toFixed(2),
      close: +close.toFixed(2),
      volume: Math.floor(Math.random() * 1000000),
    });
    price = close;
  }
  return data;
}
