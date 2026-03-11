"use client";

import { useState, useMemo } from "react";
import { buildPnFChart } from "@/lib/pnf/chart-engine";
import { detectPatterns } from "@/lib/pnf/pattern-detector";
import { calculateTrendLines } from "@/lib/pnf/trend-lines";
import { scoreSignals } from "@/lib/pnf/signal-scorer";
import { calculatePositionSize } from "@/lib/pnf/position-sizing";
import { generateMockData } from "@/lib/pnf/mock-data";
import { BoxMethod } from "@/lib/pnf/types";

export default function Dashboard() {
  const [method, setMethod] = useState<BoxMethod>("traditional");
  const [reversal, setReversal] = useState(3);
  const [account, setAccount] = useState(100000);
  const [riskPct, setRiskPct] = useState(0.01);

  const data = useMemo(() => generateMockData(250), []);

  const chart = useMemo(() => {
    try {
      return buildPnFChart(data, method, reversal);
    } catch {
      return null;
    }
  }, [data, method, reversal]);

  const patterns = useMemo(() => {
    if (!chart) return [];
    return detectPatterns(chart.columns, chart.boxSize);
  }, [chart]);

  const { trendState, bsl, brl } = useMemo(() => {
    if (!chart) return { trendState: "NEUTRAL" as const, bsl: null, brl: null };
    return calculateTrendLines(chart.columns, chart.boxSize);
  }, [chart]);

  const scoredSignals = useMemo(() => {
    return scoreSignals(patterns, trendState, true).filter((s) => s.execute);
  }, [patterns, trendState]);

  if (!chart) return <div className="p-8 text-red-400">Error building chart</div>;

  const lastSignal = scoredSignals[scoredSignals.length - 1];
  const posSize = lastSignal
    ? calculatePositionSize(account, riskPct, lastSignal.price, lastSignal.stop, chart.boxSize)
    : 0;

  // Build grid for visualization
  const allPrices = chart.columns.flatMap((c) => c.boxes);
  const minPrice = Math.min(...allPrices);
  const maxPrice = Math.max(...allPrices);
  const priceRange = maxPrice - minPrice;
  const displayCols = chart.columns.slice(-30); // show last 30 columns

  // Suppress unused variable warnings
  void bsl;
  void brl;

  return (
    <div className="min-h-screen bg-gray-950 text-white p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-emerald-400">P&amp;F Trading Dashboard</h1>
            <p className="text-gray-400">Point &amp; Figure Analysis Engine</p>
          </div>
          <div className={`px-4 py-2 rounded-full font-bold text-sm ${
            trendState === "BULLISH" ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/50" :
            trendState === "BEARISH" ? "bg-red-500/20 text-red-400 border border-red-500/50" :
            "bg-gray-700 text-gray-400"
          }`}>
            {trendState} TREND
          </div>
        </div>

        {/* Controls */}
        <div className="bg-gray-900 rounded-xl p-4 border border-gray-800 grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <label className="text-xs text-gray-400 block mb-1">Box Method</label>
            <select
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm"
              value={method}
              onChange={(e) => setMethod(e.target.value as BoxMethod)}
            >
              <option value="traditional">Traditional</option>
              <option value="percentage">Percentage (1%)</option>
              <option value="fixed">Fixed ($1)</option>
            </select>
          </div>
          <div>
            <label className="text-xs text-gray-400 block mb-1">Reversal</label>
            <select
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm"
              value={reversal}
              onChange={(e) => setReversal(Number(e.target.value))}
            >
              <option value={1}>1-Box</option>
              <option value={3}>3-Box</option>
              <option value={5}>5-Box</option>
            </select>
          </div>
          <div>
            <label className="text-xs text-gray-400 block mb-1">Account ($)</label>
            <input
              type="number"
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm"
              value={account}
              onChange={(e) => setAccount(Number(e.target.value))}
            />
          </div>
          <div>
            <label className="text-xs text-gray-400 block mb-1">Risk %</label>
            <input
              type="number"
              step="0.005"
              min="0.001"
              max="0.05"
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm"
              value={riskPct}
              onChange={(e) => setRiskPct(Number(e.target.value))}
            />
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: "Total Columns", value: chart.columns.length },
            { label: "Box Size", value: `$${chart.boxSize.toFixed(2)}` },
            { label: "Signals Detected", value: patterns.length },
            { label: "Actionable Signals", value: scoredSignals.length },
          ].map((s) => (
            <div key={s.label} className="bg-gray-900 border border-gray-800 rounded-xl p-4 text-center">
              <div className="text-2xl font-bold text-emerald-400">{s.value}</div>
              <div className="text-xs text-gray-400">{s.label}</div>
            </div>
          ))}
        </div>

        {/* P&F Chart Visualization */}
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-4">
          <h2 className="text-lg font-semibold mb-4">P&amp;F Chart (Last 30 Columns)</h2>
          <div className="overflow-x-auto">
            <div className="flex gap-1 min-w-max items-end pb-4">
              {displayCols.map((col, i) => {
                const colHeight = Math.max(24, ((col.top - col.bottom) / (priceRange || 1)) * 400);

                return (
                  <div key={i} className="flex flex-col items-center" style={{ width: 28 }}>
                    <div className="text-xs text-gray-600 mb-1 text-center leading-tight">
                      {col.top.toFixed(0)}
                    </div>
                    <div
                      className={`w-6 rounded flex items-center justify-center text-xs font-bold ${
                        col.direction === "X"
                          ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500"
                          : "bg-red-500/20 text-red-400 border border-red-500"
                      }`}
                      style={{ height: Math.max(24, colHeight) }}
                    >
                      {col.direction === "X" ? "X" : "O"}
                    </div>
                    <div className="text-xs text-gray-600 mt-1 text-center leading-tight">
                      {col.bottom.toFixed(0)}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Signals Table */}
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-4">
          <h2 className="text-lg font-semibold mb-4">Actionable Signals (Score ≥ 6)</h2>
          {scoredSignals.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No actionable signals with current settings</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-gray-400 text-left border-b border-gray-800">
                    <th className="pb-2">Pattern</th>
                    <th className="pb-2">Direction</th>
                    <th className="pb-2">Entry</th>
                    <th className="pb-2">Stop</th>
                    <th className="pb-2">Target</th>
                    <th className="pb-2">Score</th>
                    <th className="pb-2">Confidence</th>
                  </tr>
                </thead>
                <tbody>
                  {scoredSignals.slice(-10).map((s, i) => (
                    <tr key={i} className="border-b border-gray-800/50 py-2">
                      <td className="py-2 font-mono text-xs text-gray-300">{s.type.replace(/_/g, " ")}</td>
                      <td className={`py-2 font-bold ${s.direction === "BUY" ? "text-emerald-400" : "text-red-400"}`}>
                        {s.direction}
                      </td>
                      <td className="py-2">${s.price.toFixed(2)}</td>
                      <td className="py-2 text-red-400">${s.stop.toFixed(2)}</td>
                      <td className="py-2 text-emerald-400">${s.verticalTarget.toFixed(2)}</td>
                      <td className="py-2">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                          s.finalScore >= 8 ? "bg-emerald-500/20 text-emerald-400" :
                          s.finalScore >= 6 ? "bg-yellow-500/20 text-yellow-400" :
                          "bg-gray-700 text-gray-400"
                        }`}>
                          {s.finalScore.toFixed(1)}/10
                        </span>
                      </td>
                      <td className={`py-2 text-xs font-semibold ${
                        s.confidence === "HIGH" ? "text-emerald-400" :
                        s.confidence === "MEDIUM" ? "text-yellow-400" : "text-gray-400"
                      }`}>{s.confidence}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Position Calculator */}
        {lastSignal && (
          <div className="bg-gray-900 border border-emerald-500/30 rounded-xl p-4">
            <h2 className="text-lg font-semibold mb-4 text-emerald-400">Position Calculator — Last Signal</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: "Entry Price", value: `$${lastSignal.price.toFixed(2)}` },
                { label: "Stop Loss", value: `$${lastSignal.stop.toFixed(2)}`, color: "text-red-400" },
                { label: "Target 1 (Vertical)", value: `$${lastSignal.verticalTarget.toFixed(2)}`, color: "text-emerald-400" },
                { label: "Position Size", value: `${posSize} units`, color: "text-blue-400" },
              ].map((item) => (
                <div key={item.label} className="bg-gray-800 rounded-lg p-3">
                  <div className={`text-xl font-bold ${item.color ?? "text-white"}`}>{item.value}</div>
                  <div className="text-xs text-gray-400">{item.label}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
