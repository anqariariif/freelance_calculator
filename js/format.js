const CURRENCY_LOCALES = Object.freeze({
  PKR: "en-PK",
  USD: "en-US",
  EUR: "de-DE",
  GBP: "en-GB",
});

const CURRENCY_SYMBOLS = Object.freeze({
  PKR: "Rs",
  USD: "$",
  EUR: "€",
  GBP: "£",
});

function assertCurrency(currency) {
  if (!Object.hasOwn(CURRENCY_LOCALES, currency)) {
    throw new RangeError(`Unsupported currency: ${currency}`);
  }
}

export function formatCurrency(value, currency) {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new TypeError("Currency value must be a finite number.");
  }

  assertCurrency(currency);
  return new Intl.NumberFormat(CURRENCY_LOCALES[currency], {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatNumber(value, maximumFractionDigits = 2) {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new TypeError("Number value must be a finite number.");
  }

  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits,
  }).format(value);
}

export function getCurrencySymbol(currency) {
  assertCurrency(currency);
  return CURRENCY_SYMBOLS[currency];
}