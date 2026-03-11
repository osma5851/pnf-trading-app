export function calculatePositionSize(
  accountSize: number,
  riskPct: number,
  entry: number,
  stop: number,
  boxSize: number
): number {
  const maxRisk = accountSize * riskPct;
  const minRisk = 3 * boxSize;
  const actualRisk = Math.max(Math.abs(entry - stop), minRisk);
  return Math.floor(maxRisk / actualRisk);
}

export function calculateRiskReward(entry: number, stop: number, target: number): number {
  const risk = Math.abs(entry - stop);
  const reward = Math.abs(target - entry);
  return risk > 0 ? reward / risk : 0;
}
