'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const calc = require('../index.cjs');

test('addTax: add 20% VAT to 100', () => {
  const r = calc.addTax(100, 20);
  assert.equal(r.net, 100);
  assert.equal(r.tax, 20);
  assert.equal(r.gross, 120);
});

test('removeVat: 120 gross contains 20 VAT at 20%', () => {
  const r = calc.removeVat(120, 20);
  assert.equal(r.net, 100);
  assert.equal(r.tax, 20);
  assert.equal(r.gross, 120);
});

test('add/remove are inverses', () => {
  const a = calc.addVat(250, 19);
  const b = calc.removeVat(a.gross, 19);
  assert.equal(b.net, 250);
});

test('standardRate for known countries', () => {
  assert.equal(calc.standardRate('uk'), 20);
  assert.equal(calc.standardRate('germany'), 19);
  assert.equal(calc.standardRate('australia'), 10);
  assert.equal(calc.standardRate('india'), 18);
  assert.equal(calc.standardRate('not-a-country'), undefined);
});

test('9 countries, all have rates', () => {
  assert.equal(calc.COUNTRIES.length, 9);
  for (const c of calc.COUNTRIES) assert.ok(c.rates.length > 0, c.slug);
});

test('getCountry returns the right record', () => {
  assert.equal(calc.getCountry('uk').authority, 'HMRC');
  assert.equal(calc.getCountry('nz'), undefined);
});

test('freelanceRate math', () => {
  const r = calc.freelanceRate({ targetTakeHome: 60000, expensesPct: 10, weeks: 46, hoursPerWeek: 30, taxPct: 20 });
  const expectedGross = 60000 / 0.9 / 0.8;
  assert.equal(r.yearly, calc.round2(expectedGross));
  assert.ok(r.hourly > 0);
  assert.ok(r.month > 0);
});

test('format adds symbol and thousands separators', () => {
  assert.equal(calc.format(1234.5, '£'), '£1,234.50');
});

test('invalid input throws', () => {
  assert.throws(() => calc.addTax('x', 20), TypeError);
  assert.throws(() => calc.removeTax(100, 'x'), TypeError);
});
