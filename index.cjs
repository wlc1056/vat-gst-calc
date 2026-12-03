'use strict';

/**
 * vat-gst-calc — zero-dependency VAT/GST math used by GetVatCalc.
 * CommonJS is the single source of truth; the ESM entry wraps this module.
 */

// 9 countries, calibrated 2026-01. Same dataset that powers getvatcalc.com.
const COUNTRIES = [
  {
    slug: 'uk', name: 'the United Kingdom', short: 'UK', currency: 'GBP', symbol: '£', taxName: 'VAT', authority: 'HMRC',
    rates: [
      { rate: 20, label: 'Standard', kind: 'standard', notes: 'Most goods and services' },
      { rate: 5, label: 'Reduced', kind: 'reduced', notes: "Home energy, children's car seats" },
      { rate: 0, label: 'Zero', kind: 'zero', notes: "Food, books, children's clothing" },
    ],
  },
  {
    slug: 'germany', name: 'Germany', short: 'Germany', currency: 'EUR', symbol: '€', taxName: 'VAT', authority: 'BZSt',
    rates: [
      { rate: 19, label: 'Standard', kind: 'standard', notes: 'Most goods and services' },
      { rate: 7, label: 'Reduced', kind: 'reduced', notes: 'Food, books, newspapers, hotels' },
    ],
  },
  {
    slug: 'france', name: 'France', short: 'France', currency: 'EUR', symbol: '€', taxName: 'VAT', authority: 'DGFiP',
    rates: [
      { rate: 20, label: 'Standard', kind: 'standard', notes: 'Most goods and services' },
      { rate: 10, label: 'Intermediate', kind: 'reduced', notes: 'Restaurant meals, passenger transport' },
      { rate: 5.5, label: 'Reduced', kind: 'reduced', notes: 'Food, books, gas & electricity' },
    ],
  },
  {
    slug: 'netherlands', name: 'the Netherlands', short: 'Netherlands', currency: 'EUR', symbol: '€', taxName: 'VAT', authority: 'Belastingdienst',
    rates: [
      { rate: 21, label: 'Standard', kind: 'standard', notes: 'Most goods and services' },
      { rate: 9, label: 'Reduced', kind: 'reduced', notes: 'Food, medicines, books, art' },
    ],
  },
  {
    slug: 'ireland', name: 'Ireland', short: 'Ireland', currency: 'EUR', symbol: '€', taxName: 'VAT', authority: 'Irish Revenue',
    rates: [
      { rate: 23, label: 'Standard', kind: 'standard', notes: 'Most goods and services' },
      { rate: 13.5, label: 'Reduced', kind: 'reduced', notes: 'Construction services, fuel, veterinary' },
      { rate: 9, label: 'Second reduced', kind: 'reduced', notes: 'Hospitality, tourism-related services' },
      { rate: 4.8, label: 'Livestock', kind: 'reduced', notes: 'Livestock, greyhounds, service flats' },
    ],
  },
  {
    slug: 'australia', name: 'Australia', short: 'Australia', currency: 'AUD', symbol: 'A$', taxName: 'GST', authority: 'ATO',
    rates: [{ rate: 10, label: 'Standard', kind: 'standard', notes: 'Most goods, services and digital products' }],
  },
  {
    slug: 'new-zealand', name: 'New Zealand', short: 'New Zealand', currency: 'NZD', symbol: 'NZ$', taxName: 'GST', authority: 'IRD',
    rates: [{ rate: 15, label: 'Standard', kind: 'standard', notes: 'Most goods and services' }],
  },
  {
    slug: 'singapore', name: 'Singapore', short: 'Singapore', currency: 'SGD', symbol: 'S$', taxName: 'GST', authority: 'IRAS',
    rates: [{ rate: 9, label: 'Standard', kind: 'standard', notes: 'Most goods and services (9% since 2024)' }],
  },
  {
    slug: 'india', name: 'India', short: 'India', currency: 'INR', symbol: '₹', taxName: 'GST', authority: 'GST Council',
    rates: [
      { rate: 5, label: 'Essentials', kind: 'reduced', notes: 'Essential food items, economy air travel' },
      { rate: 12, label: 'Standard goods', kind: 'reduced', notes: 'Processed food, mobile phones, umbrellas' },
      { rate: 18, label: 'Standard services', kind: 'standard', notes: 'Most services, electronics, IT services' },
      { rate: 28, label: 'Luxury', kind: 'luxury', notes: 'Cars, tobacco, aerated drinks' },
    ],
  },
];

function round2(n) {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

/**
 * Add tax to a net amount.
 * @param {number} net net amount (tax excluded)
 * @param {number} rate tax rate in percent (e.g. 20)
 * @param {boolean} [round=true] round monetary outputs to 2 decimals
 * @returns {{net:number, tax:number, gross:number, rate:number}}
 */
function addTax(net, rate, round) {
  if (typeof net !== 'number' || !isFinite(net)) throw new TypeError('net must be a finite number');
  if (typeof rate !== 'number' || !isFinite(rate)) throw new TypeError('rate must be a finite number');
  const doRound = round !== false;
  const gross = net * (1 + rate / 100);
  const tax = gross - net;
  return doRound
    ? { net: round2(net), tax: round2(tax), gross: round2(gross), rate }
    : { net, tax, gross, rate };
}

/**
 * Remove tax from a gross amount (tax-inclusive price).
 * @param {number} gross gross amount (tax included)
 * @param {number} rate tax rate in percent (e.g. 20)
 * @param {boolean} [round=true] round monetary outputs to 2 decimals
 * @returns {{net:number, tax:number, gross:number, rate:number}}
 */
function removeTax(gross, rate, round) {
  if (typeof gross !== 'number' || !isFinite(gross)) throw new TypeError('gross must be a finite number');
  if (typeof rate !== 'number' || !isFinite(rate)) throw new TypeError('rate must be a finite number');
  const doRound = round !== false;
  const net = gross / (1 + rate / 100);
  const tax = gross - net;
  return doRound
    ? { net: round2(net), tax: round2(tax), gross: round2(gross), rate }
    : { net, tax, gross, rate };
}

/**
 * Standard rate for a supported country (first rate whose kind === 'standard').
 * @param {string} slug country slug, e.g. 'uk'
 * @returns {number|undefined}
 */
function standardRate(slug) {
  const c = COUNTRIES.find((x) => x.slug === slug);
  if (!c) return undefined;
  const s = c.rates.find((r) => r.kind === 'standard') || c.rates[0];
  return s ? s.rate : undefined;
}

/** Look up a country by slug. */
function getCountry(slug) {
  return COUNTRIES.find((c) => c.slug === slug);
}

/**
 * Freelance hourly-rate calculator (same model as getvatcalc.com/freelance-rate-calculator/).
 * @param {object} opts
 * @param {number} opts.targetTakeHome desired after-tax income
 * @param {number} [opts.expensesPct] business expenses as % of gross (default 0)
 * @param {number} [opts.weeks] billable weeks per year (default 46)
 * @param {number} [opts.hoursPerWeek] billable hours per week (default 30)
 * @param {number} [opts.taxPct] effective tax rate % (default 0, clamped 0..90)
 * @returns {{hourly:number, day:number, week:number, month:number, yearly:number}}
 */
function freelanceRate(opts) {
  if (!opts || typeof opts !== 'object') throw new TypeError('opts must be an object');
  const target = Number(opts.targetTakeHome) || 0;
  const expPct = Number(opts.expensesPct) || 0;
  const weeks = Math.max(Number(opts.weeks) || 46, 1);
  const hoursPerWeek = Math.max(Number(opts.hoursPerWeek) || 30, 1);
  const taxRate = Math.min(Math.max(Number(opts.taxPct) || 0, 0), 90);
  const grossNeeded = target / (1 - expPct / 100) / (1 - taxRate / 100);
  const billableHours = weeks * hoursPerWeek;
  return {
    hourly: round2(billableHours > 0 ? grossNeeded / billableHours : 0),
    day: round2((billableHours > 0 ? grossNeeded / billableHours : 0) * 8),
    week: round2((billableHours > 0 ? grossNeeded / billableHours : 0) * hoursPerWeek),
    month: round2(grossNeeded / 12),
    yearly: round2(grossNeeded),
  };
}

/** Format an amount with a currency symbol and thousands separators. */
function format(amount, symbol) {
  const n = round2(amount);
  const s = n.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return (symbol || '') + s;
}

module.exports = {
  COUNTRIES,
  countries: COUNTRIES,
  addTax,
  removeTax,
  addVat: addTax,
  removeVat: removeTax,
  standardRate,
  getCountry,
  freelanceRate,
  format,
  round2,
};
