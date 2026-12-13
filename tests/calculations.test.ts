import { test } from "node:test";
import assert from "node:assert/strict";
import { Calculator as C, Statistics as S, formatNumber } from "../src/utils/calculations.ts";

const close = (a: number, b: number, eps = 1e-9) => assert.ok(Math.abs(a - b) < eps, `${a} is not ${b}`);

test("basic operations", () => {
  assert.equal(C.add(2, 3), 5);
  assert.equal(C.subtract(2, 3), -1);
  assert.equal(C.multiply(-4, 2.5), -10);
  assert.equal(C.divide(9, 3), 3);
  assert.throws(() => C.divide(1, 0), /Division by zero/);
  assert.equal(C.power(2, 10), 1024);
  assert.equal(C.percent(25, 200), 12.5);
});

test("0.1 + 0.2 shows as 0.3", () => {
  assert.equal(formatNumber(C.add(0.1, 0.2)), "0.3");
});

test("square root and logs reject bad input", () => {
  assert.equal(C.sqrt(16), 4);
  assert.throws(() => C.sqrt(-1));
  assert.equal(C.log(1000), 3);
  close(C.ln(Math.E), 1);
  assert.throws(() => C.log(0));
  assert.throws(() => C.ln(-2));
});

test("factorial", () => {
  assert.equal(C.factorial(0), 1);
  assert.equal(C.factorial(5), 120);
  assert.throws(() => C.factorial(-1));
  assert.throws(() => C.factorial(2.5));
  assert.ok(Number.isFinite(C.factorial(170)));
  assert.throws(() => C.factorial(171), /too large/);
});

test("trig in degrees and radians", () => {
  assert.equal(formatNumber(C.sin(30, "deg")), "0.5");
  assert.equal(formatNumber(C.cos(60, "deg")), "0.5");
  assert.equal(formatNumber(C.sin(180, "deg")), "0");
  assert.equal(formatNumber(C.tan(45, "deg")), "1");
  close(C.sin(Math.PI / 2), 1);
});

test("tan at 90° is an error, not a huge number", () => {
  assert.throws(() => C.tan(90, "deg"), /undefined/);
  assert.throws(() => C.tan(270, "deg"), /undefined/);
  assert.throws(() => C.tan(-90, "deg"), /undefined/);
  assert.throws(() => C.tan(Math.PI / 2, "rad"), /undefined/);
  assert.equal(formatNumber(C.tan(180, "deg")), "0");
});

test("combinations and permutations, including big n", () => {
  assert.equal(C.combination(5, 2), 10);
  assert.equal(C.combination(10, 0), 1);
  assert.equal(C.combination(52, 5), 2598960);
  assert.equal(C.combination(200, 3), 1313400);
  assert.equal(C.permutation(5, 2), 20);
  assert.equal(C.permutation(200, 2), 39800);
  assert.throws(() => C.combination(3, 5));
  assert.throws(() => C.permutation(4, -1));
});

test("formatNumber", () => {
  assert.equal(formatNumber(1 / 3), "0.3333333333");
  assert.equal(formatNumber(12345678), "1.234568e+7");
  assert.equal(formatNumber(0.00001234), "1.234000e-5");
  assert.equal(formatNumber(NaN), "Error");
  assert.equal(formatNumber(Infinity), "Error");
});

test("mean, median, min and max", () => {
  assert.equal(S.mean([1, 2, 3, 4]), 2.5);
  assert.equal(S.median([5, 1, 3]), 3);
  assert.equal(S.median([4, 1, 3, 2]), 2.5);
  assert.equal(S.min([3, -2, 7]), -2);
  assert.equal(S.max([3, -2, 7]), 7);
  assert.throws(() => S.mean([]));
});

test("min and max work for a very long list", () => {
  const many = Array.from({ length: 200000 }, (_, i) => i);
  assert.equal(S.max(many), 199999);
  assert.equal(S.min(many), 0);
});

test("population and sample variance (the textbook example)", () => {
  const v = [2, 4, 4, 4, 5, 5, 7, 9];
  assert.equal(S.variance(v), 4);
  assert.equal(S.standardDeviation(v), 2);
  close(S.sampleVariance(v), 32 / 7);
  close(S.sampleStandardDeviation(v), Math.sqrt(32 / 7));
  assert.throws(() => S.sampleVariance([5]));
});

test("parse reads commas, spaces and new lines, and names a bad entry", () => {
  assert.deepEqual(S.parse("1, 2, 3"), [1, 2, 3]);
  assert.deepEqual(S.parse("1 2\n3;4"), [1, 2, 3, 4]);
  assert.deepEqual(S.parse("-1.5, .5, 2e3"), [-1.5, 0.5, 2000]);
  assert.throws(() => S.parse("1, two, 3"), /"two" isn't a number/);
  assert.throws(() => S.parse("12abc"), /isn't a number/);
  assert.throws(() => S.parse("   "), /at least one number/);
});

test("describe gives every result and the working", () => {
  const d = S.describe([2, 4, 4, 4, 5, 5, 7, 9]);
  assert.equal(d.count, 8);
  assert.equal(d.sum, 40);
  assert.equal(d.mean, 5);
  assert.equal(d.median, 4.5);
  assert.equal(d.variance, 4);
  assert.equal(d.range, 7);
  assert.ok(d.steps.includes("Mean: 40 ÷ 8 = 5"));
  assert.ok(d.steps.some((s) => s.startsWith("Median: average of positions 4 and 5")));
  assert.ok(d.steps.includes("Population variance (÷ n): 32 ÷ 8 = 4"));
  assert.ok(d.steps.some((s) => s.startsWith("Sample variance (÷ n − 1): 32 ÷ 7")));
});

test("describe with one number has no sample variance", () => {
  const d = S.describe([7]);
  assert.equal(d.sampleVariance, null);
  assert.equal(d.standardDeviation, 0);
  assert.ok(!d.steps.some((s) => s.startsWith("Sample")));
});
