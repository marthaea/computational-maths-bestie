
export class Calculator {
  static add(a: number, b: number): number {
    return a + b;
  }

  static subtract(a: number, b: number): number {
    return a - b;
  }

  static multiply(a: number, b: number): number {
    return a * b;
  }

  static divide(a: number, b: number): number {
    if (b === 0) throw new Error('Division by zero');
    return a / b;
  }

  static power(base: number, exponent: number): number {
    return Math.pow(base, exponent);
  }

  static sqrt(n: number): number {
    if (n < 0) throw new Error('Square root of negative number');
    return Math.sqrt(n);
  }

  static factorial(n: number): number {
    if (n < 0 || !Number.isInteger(n)) throw new Error('Factorial requires non-negative integer');
    if (n > 170) throw new Error('Factorial too large to show (above 170!)');
    if (n === 0 || n === 1) return 1;
    let result = 1;
    for (let i = 2; i <= n; i++) {
      result *= i;
    }
    return result;
  }

  static sin(angle: number, angleMode: 'deg' | 'rad' = 'rad'): number {
    const radians = angleMode === 'deg' ? angle * Math.PI / 180 : angle;
    return Math.sin(radians);
  }

  static cos(angle: number, angleMode: 'deg' | 'rad' = 'rad'): number {
    const radians = angleMode === 'deg' ? angle * Math.PI / 180 : angle;
    return Math.cos(radians);
  }

  static tan(angle: number, angleMode: 'deg' | 'rad' = 'rad'): number {
    // tan is undefined at 90°, 270° and so on. Without this check the answer comes out as a huge
    // number like 16331239353195370, because π/2 can't be stored exactly.
    if (angleMode === 'deg' && Math.abs(((angle % 180) + 180) % 180 - 90) < 1e-9) {
      throw new Error('tan is undefined at 90° + k·180°');
    }
    const radians = angleMode === 'deg' ? angle * Math.PI / 180 : angle;
    if (Math.abs(Math.cos(radians)) < 1e-12) throw new Error('tan is undefined at π/2 + kπ');
    return Math.tan(radians);
  }

  static log(n: number): number {
    if (n <= 0) throw new Error('Logarithm of non-positive number');
    return Math.log10(n);
  }

  static ln(n: number): number {
    if (n <= 0) throw new Error('Natural logarithm of non-positive number');
    return Math.log(n);
  }

  static exp(n: number): number {
    return Math.exp(n);
  }

  static abs(n: number): number {
    return Math.abs(n);
  }

  static percent(value: number, total: number): number {
    return (value / total) * 100;
  }

  static combination(n: number, r: number): number {
    if (r > n || r < 0 || !Number.isInteger(n) || !Number.isInteger(r)) {
      throw new Error('Invalid combination parameters');
    }
    // Multiply step by step instead of dividing huge factorials, so C(200, 3) works.
    const k = Math.min(r, n - r);
    let result = 1;
    for (let i = 1; i <= k; i++) result = (result * (n - k + i)) / i;
    return Math.round(result);
  }

  static permutation(n: number, r: number): number {
    if (r > n || r < 0 || !Number.isInteger(n) || !Number.isInteger(r)) {
      throw new Error('Invalid permutation parameters');
    }
    let result = 1;
    for (let i = n - r + 1; i <= n; i++) result *= i;
    return result;
  }
}

export interface StatisticsSummary {
  count: number;
  sum: number;
  mean: number;
  median: number;
  /** Population variance: divide by n. Use when the numbers are the whole group. */
  variance: number;
  standardDeviation: number;
  /** Sample variance: divide by n − 1. Use when the numbers are a sample. Null for one number. */
  sampleVariance: number | null;
  sampleStandardDeviation: number | null;
  min: number;
  max: number;
  range: number;
  /** The working, one line per step, for students to follow. */
  steps: string[];
}

/** Rounds for showing working: up to 4 decimals, no trailing zeros. */
const show = (n: number) => String(Math.round(n * 10000) / 10000);

export class Statistics {
  static sum(values: number[]): number {
    return values.reduce((total, val) => total + val, 0);
  }

  static sampleVariance(values: number[]): number {
    if (values.length < 2) throw new Error('Sample variance needs at least two numbers');
    const mean = this.mean(values);
    return values.reduce((total, val) => total + (val - mean) ** 2, 0) / (values.length - 1);
  }

  static sampleStandardDeviation(values: number[]): number {
    return Math.sqrt(this.sampleVariance(values));
  }

  /** Reads "1, 2, 3" or "1 2 3" or one number per line. Throws on anything that isn't a number. */
  static parse(input: string): number[] {
    const parts = input.split(/[\s,;]+/).map((v) => v.trim()).filter((v) => v !== '');
    if (parts.length === 0) throw new Error('Please enter at least one number.');
    const bad = parts.find((v) => !/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(v));
    if (bad !== undefined) throw new Error(`"${bad}" isn't a number. Use numbers separated by commas or spaces.`);
    return parts.map(Number);
  }

  /** Every result plus the working that gets there. */
  static describe(values: number[]): StatisticsSummary {
    if (values.length === 0) throw new Error('Please enter at least one number.');
    const n = values.length;
    const sum = this.sum(values);
    const mean = sum / n;
    const sorted = [...values].sort((a, b) => a - b);
    const median = this.median(values);
    const squares = values.map((v) => (v - mean) ** 2);
    const sumSquares = this.sum(squares);
    const variance = sumSquares / n;
    const sampleVariance = n > 1 ? sumSquares / (n - 1) : null;
    const mid = Math.floor(n / 2);

    const steps = [
      `Count: n = ${n}`,
      `Sum: ${values.map(show).join(' + ')} = ${show(sum)}`,
      `Mean: ${show(sum)} ÷ ${n} = ${show(mean)}`,
      `Sorted: ${sorted.map(show).join(', ')}`,
      n % 2 === 1
        ? `Median: the middle value (position ${mid + 1} of ${n}) = ${show(median)}`
        : `Median: average of positions ${mid} and ${mid + 1} = (${show(sorted[mid - 1])} + ${show(sorted[mid])}) ÷ 2 = ${show(median)}`,
      `Squared distances from the mean: ${values.map((v) => `(${show(v)} − ${show(mean)})² = ${show((v - mean) ** 2)}`).join('; ')}`,
      `Sum of squared distances: ${show(sumSquares)}`,
      `Population variance (÷ n): ${show(sumSquares)} ÷ ${n} = ${show(variance)}`,
      `Population standard deviation: √${show(variance)} = ${show(Math.sqrt(variance))}`,
    ];
    if (sampleVariance !== null) {
      steps.push(
        `Sample variance (÷ n − 1): ${show(sumSquares)} ÷ ${n - 1} = ${show(sampleVariance)}`,
        `Sample standard deviation: √${show(sampleVariance)} = ${show(Math.sqrt(sampleVariance))}`,
      );
    }
    steps.push(`Range: ${show(sorted[n - 1])} − ${show(sorted[0])} = ${show(sorted[n - 1] - sorted[0])}`);

    return {
      count: n,
      sum,
      mean,
      median,
      variance,
      standardDeviation: Math.sqrt(variance),
      sampleVariance,
      sampleStandardDeviation: sampleVariance === null ? null : Math.sqrt(sampleVariance),
      min: sorted[0],
      max: sorted[n - 1],
      range: sorted[n - 1] - sorted[0],
      steps,
    };
  }

  static mean(values: number[]): number {
    if (values.length === 0) throw new Error('Cannot calculate mean of empty array');
    return values.reduce((sum, val) => sum + val, 0) / values.length;
  }

  static median(values: number[]): number {
    if (values.length === 0) throw new Error('Cannot calculate median of empty array');
    const sorted = [...values].sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    return sorted.length % 2 === 0 
      ? (sorted[mid - 1] + sorted[mid]) / 2 
      : sorted[mid];
  }

  static variance(values: number[]): number {
    if (values.length === 0) throw new Error('Cannot calculate variance of empty array');
    const mean = this.mean(values);
    const squaredDiffs = values.map(val => Math.pow(val - mean, 2));
    return this.mean(squaredDiffs);
  }

  static standardDeviation(values: number[]): number {
    return Math.sqrt(this.variance(values));
  }

  static min(values: number[]): number {
    if (values.length === 0) throw new Error('Cannot find minimum of empty array');
    return values.reduce((a, b) => (b < a ? b : a));
  }

  static max(values: number[]): number {
    if (values.length === 0) throw new Error('Cannot find maximum of empty array');
    return values.reduce((a, b) => (b > a ? b : a)); // no spread, so very long lists work
  }
}

export function formatNumber(num: number, precision: number = 10): string {
  if (isNaN(num) || !isFinite(num)) return 'Error';
  
  const rounded = Math.round(num * Math.pow(10, precision)) / Math.pow(10, precision);
  
  if (Math.abs(rounded) >= 1e6 || (Math.abs(rounded) < 1e-4 && rounded !== 0)) {
    return rounded.toExponential(6);
  }
  
  return rounded.toString();
}