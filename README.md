# vat-gst-calc

[![npm version](https://img.shields.io/npm/v/vat-gst-calc.svg)](https://www.npmjs.com/package/vat-gst-calc)
[![license](https://img.shields.io/npm/l/vat-gst-calc.svg)](./LICENSE)
[![node](https://img.shields.io/node/v/vat-gst-calc.svg)](https://nodejs.org)

> **Zero-dependency VAT/GST calculator library — the math behind [GetVatCalc.com](https://getvatcalc.com).**
>
> Try the free online tools: [VAT Calculator](https://getvatcalc.com/) · [Remove VAT](https://getvatcalc.com/remove-vat/) · [VAT Rates by Country](https://getvatcalc.com/vat-rates/) · [Freelance Rate Calculator](https://getvatcalc.com/freelance-rate-calculator/)

Add or remove VAT/GST, look up official standard & reduced rates for 9 countries (UK, Germany, France, Netherlands, Ireland, Australia, New Zealand, Singapore, India), and compute freelance day/hourly rates. No dependencies, works in Node and the browser, CommonJS + ESM.

## Install

```bash
npm install vat-gst-calc
```

## Quick start

```js
// ESM
import { addTax, removeTax, standardRate } from 'vat-gst-calc';

// CommonJS
// const { addTax, removeTax, standardRate } = require('vat-gst-calc');

addTax(100, 20);   // { net: 100, tax: 20, gross: 120, rate: 20 }
removeTax(120, 20);// { net: 100, tax: 20, gross: 120, rate: 20 }
standardRate('uk');// 20
```

## API

### `addTax(net, rate[, round])` / `addVat(...)`
Adds tax to a net amount. Returns `{ net, tax, gross, rate }`. Set `round = false` for unrounded floats.

### `removeTax(gross, rate[, round])` / `removeVat(...)`
Extracts the tax component from a tax-inclusive price. Returns the same shape.

### `standardRate(slug)`
Returns the standard rate (%) for a country slug, or `undefined` if unknown.

### `getCountry(slug)`
Returns the full country record (name, currency, authority, all rates).

### `COUNTRIES`
Array of all 9 supported country records.

### `freelanceRate({ targetTakeHome, expensesPct, weeks, hoursPerWeek, taxPct })`
Reverse-computes the gross revenue and hourly/day/week/month rate needed to hit a target take-home pay. Defaults: `weeks=46`, `hoursPerWeek=30`, taxes clamped to `0–90%`.

### `format(amount, symbol)`
Formats to 2 decimals with thousands separators, e.g. `format(1234.5, '£') → '£1,234.50'`.

## Supported countries

| Country | Tax | Standard rate | Currency |
|---|---|---|---|
| United Kingdom | VAT | 20% | GBP |
| Germany | VAT | 19% | EUR |
| France | VAT | 20% | EUR |
| Netherlands | VAT | 21% | EUR |
| Ireland | VAT | 23% | EUR |
| Australia | GST | 10% | AUD |
| New Zealand | GST | 15% | NZD |
| Singapore | GST | 9% | SGD |
| India | GST | 18% | INR |

Rates calibrated 2026-01. Source data and online calculators: [getvatcalc.com](https://getvatcalc.com).

## Disclaimer

Rates are provided for convenience. Always confirm current rates with your local tax authority (HMRC, BZSt, DGFiP, ATO, IRAS, etc.) before filing.

## License

MIT © [GetVatCalc](https://getvatcalc.com)
