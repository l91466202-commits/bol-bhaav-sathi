import { describe, expect, it } from 'vitest';
import { applyOperator, formatNumber, percentOf } from '@/lib/calculator-rules';

describe('quick calculator', () => {
  it('multiplies rate by quantity', () => {
    expect(applyOperator(80, 3, '×')).toBe(240);
    expect(applyOperator(400, 2.5, '×')).toBe(1000);
  });
  it('adds, subtracts and divides to two decimals', () => {
    expect(applyOperator(199.99, 0.01, '+')).toBe(200);
    expect(applyOperator(500, 125.5, '-')).toBe(374.5);
    expect(applyOperator(100, 3, '÷')).toBe(33.33);
  });
  it('rejects division by zero', () => {
    expect(applyOperator(10, 0, '÷')).toBeNaN();
  });
  it('turns a number into its percent', () => {
    expect(percentOf(50)).toBe(0.5);
    expect(percentOf(10)).toBe(0.1);
  });
  it('formats Indian rupee numbers', () => {
    expect(formatNumber(1234.5)).toBe('1,234.5');
    expect(formatNumber(NaN)).toBe('Error');
  });
});
