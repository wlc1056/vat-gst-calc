// ESM entry — wraps the CommonJS single source of truth.
import core from './index.cjs';

export const COUNTRIES = core.COUNTRIES;
export const countries = core.countries;
export const addTax = core.addTax;
export const removeTax = core.removeTax;
export const addVat = core.addVat;
export const removeVat = core.removeVat;
export const standardRate = core.standardRate;
export const getCountry = core.getCountry;
export const freelanceRate = core.freelanceRate;
export const format = core.format;
export const round2 = core.round2;

export default core;
