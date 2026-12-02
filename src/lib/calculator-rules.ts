export type CalcOp = '+' | '-' | '×' | '÷';

export function applyOperator(a: number, b: number, op: CalcOp) {
  const result = op === '+' ? a + b : op === '-' ? a - b : op === '×' ? a * b : b === 0 ? NaN : a / b;
  return Number.isFinite(result) ? Math.round(result * 100) / 100 : NaN;
}

export function percentOf(value: number) {
  return Math.round(value * 100) / 10000;
}

export function formatNumber(value: number) {
  if (!Number.isFinite(value)) return 'Error';
  return value.toLocaleString('en-IN', { maximumFractionDigits: 2 });
}
