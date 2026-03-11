import { BoxMethod } from "./types";

const TRADITIONAL_SCALE = [
  { max: 5, box: 0.25 },
  { max: 20, box: 0.5 },
  { max: 100, box: 1 },
  { max: 200, box: 2 },
  { max: 500, box: 4 },
  { max: 1000, box: 5 },
  { max: Infinity, box: 10 },
];

export function getTraditionalBoxSize(price: number): number {
  for (const tier of TRADITIONAL_SCALE) {
    if (price <= tier.max) return tier.box;
  }
  return 10;
}

export function getPercentageBoxSize(price: number, pct = 0.01): number {
  return price * pct;
}

export function getATRBoxSize(highs: number[], lows: number[], period = 20): number {
  const trs = highs.map((h, i) => h - lows[i]);
  const recent = trs.slice(-period);
  return recent.reduce((a, b) => a + b, 0) / recent.length;
}

export function getBoxSize(
  price: number,
  method: BoxMethod,
  options?: { pct?: number; atrValue?: number; fixed?: number }
): number {
  switch (method) {
    case "traditional": return getTraditionalBoxSize(price);
    case "percentage": return getPercentageBoxSize(price, options?.pct ?? 0.01);
    case "atr": return options?.atrValue ?? getTraditionalBoxSize(price);
    case "fixed": return options?.fixed ?? 1;
    default: return getTraditionalBoxSize(price);
  }
}
