export type Direction = "X" | "O";
export type TrendState = "BULLISH" | "BEARISH" | "NEUTRAL";
export type BoxMethod = "traditional" | "percentage" | "atr" | "fixed";

export interface OHLCV {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume?: number;
}

export interface PnFColumn {
  direction: Direction;
  boxes: number[]; // price levels filled
  top: number;
  bottom: number;
  columnIndex: number;
  date: string;
}

export interface PnFChart {
  columns: PnFColumn[];
  boxSize: number;
  reversal: number;
  method: BoxMethod;
  currentColumn: PnFColumn;
}

export interface PatternSignal {
  type: string;
  direction: "BUY" | "SELL";
  columnIndex: number;
  price: number;
  score: number;
  stop: number;
  verticalTarget: number;
  horizontalTarget: number;
  confidence: "HIGH" | "MEDIUM" | "LOW";
}

export interface TradeEvent {
  type: string;
  direction: "LONG" | "SHORT";
  entry: number;
  stop: number;
  target1: number;
  target2: number;
  score: number;
  positionSize: number;
  date: string;
}

export interface RSAnalysis {
  rsRatio: number[];
  rsChart: PnFChart | null;
  rsState: "X_COLUMN" | "O_COLUMN";
  outperforming: boolean;
}
