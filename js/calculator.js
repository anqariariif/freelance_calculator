const MONTHS_PER_YEAR = 12;
const WEEKS_PER_MONTH = 4.33;

function assertFiniteNumber(value, label) {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new TypeError(`${label} must be a finite number.`);
  }
}

function assertNonNegative(value, label) {
  assertFiniteNumber(value, label);
  if (value < 0) {
    throw new RangeError(`${label} cannot be negative.`);
  }
}

export function calculateMonthlyBillableHours(weeklyBillableHours) {
  assertNonNegative(weeklyBillableHours, "Weekly billable hours");
  return weeklyBillableHours * WEEKS_PER_MONTH;
}

export function calculateRequiredMonthlyRevenue(
  desiredMonthlyIncome,
  monthlyBusinessExpenses,
  taxReservePercentage,
) {
  assertNonNegative(desiredMonthlyIncome, "Desired monthly income");
  assertNonNegative(monthlyBusinessExpenses, "Monthly business expenses");
  assertFiniteNumber(taxReservePercentage, "Tax reserve percentage");

  if (taxReservePercentage < 0 || taxReservePercentage >= 100) {
    throw new RangeError("Tax reserve percentage must be between 0 and 100.");
  }

  const taxRate = taxReservePercentage / 100;
  return (desiredMonthlyIncome + monthlyBusinessExpenses) / (1 - taxRate);
}

export function calculateHourlyRate(requiredMonthlyRevenue, monthlyBillableHours) {
  assertNonNegative(requiredMonthlyRevenue, "Required monthly revenue");
  assertNonNegative(monthlyBillableHours, "Monthly billable hours");

  if (monthlyBillableHours === 0) {
    throw new RangeError("Monthly billable hours must be greater than zero.");
  }

  return requiredMonthlyRevenue / monthlyBillableHours;
}

export function calculateProjectPrice(hourlyRate, estimatedProjectHours) {
  assertNonNegative(hourlyRate, "Hourly rate");
  assertNonNegative(estimatedProjectHours, "Estimated project hours");
  return hourlyRate * estimatedProjectHours;
}

export function calculateTaxReserve(
  requiredMonthlyRevenue,
  taxReservePercentage,
) {
  assertNonNegative(requiredMonthlyRevenue, "Required monthly revenue");
  assertFiniteNumber(taxReservePercentage, "Tax reserve percentage");

  if (taxReservePercentage < 0 || taxReservePercentage >= 100) {
    throw new RangeError("Tax reserve percentage must be between 0 and 100.");
  }

  return requiredMonthlyRevenue * (taxReservePercentage / 100);
}

export function calculateMonthlyProfit(
  requiredMonthlyRevenue,
  monthlyBusinessExpenses,
  taxReserve,
) {
  assertNonNegative(requiredMonthlyRevenue, "Required monthly revenue");
  assertNonNegative(monthlyBusinessExpenses, "Monthly business expenses");
  assertNonNegative(taxReserve, "Tax reserve");
  return requiredMonthlyRevenue - monthlyBusinessExpenses - taxReserve;
}

export function calculateFreelanceQuote({
  desiredMonthlyIncome,
  monthlyBusinessExpenses,
  weeklyBillableHours,
  taxReservePercentage,
  estimatedProjectHours,
}) {
  const monthlyBillableHours = calculateMonthlyBillableHours(
    weeklyBillableHours,
  );
  const requiredMonthlyRevenue = calculateRequiredMonthlyRevenue(
    desiredMonthlyIncome,
    monthlyBusinessExpenses,
    taxReservePercentage,
  );
  const hourlyRate = calculateHourlyRate(
    requiredMonthlyRevenue,
    monthlyBillableHours,
  );
  const projectPrice = calculateProjectPrice(
    hourlyRate,
    estimatedProjectHours,
  );
  const taxReserve = calculateTaxReserve(
    requiredMonthlyRevenue,
    taxReservePercentage,
  );
  const monthlyProfit = calculateMonthlyProfit(
    requiredMonthlyRevenue,
    monthlyBusinessExpenses,
    taxReserve,
  );

  return {
    monthlyBillableHours,
    requiredMonthlyRevenue,
    hourlyRate,
    projectPrice,
    taxReserve,
    monthlyProfit,
  };
}

export const calculatorConstants = Object.freeze({
  monthsPerYear: MONTHS_PER_YEAR,
  weeksPerMonth: WEEKS_PER_MONTH,
});