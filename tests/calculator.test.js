const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const calculatorSource = fs.readFileSync(
  path.resolve(__dirname, "../js/calculator.js"),
  "utf8",
);
const calculatorUrl = `data:text/javascript;base64,${Buffer.from(
  calculatorSource,
).toString("base64")}`;

let calculator;

test.before(async () => {
  calculator = await import(calculatorUrl);
});

test("calculates monthly billable hours using 4.33 weeks", () => {
  assert.equal(
    calculator.calculateMonthlyBillableHours(40),
    173.2,
  );
});

test("calculates required monthly revenue after tax reserve", () => {
  assert.equal(
    calculator.calculateRequiredMonthlyRevenue(5000, 1000, 20),
    7500,
  );
});

test("calculates hourly rate from required revenue and billable hours", () => {
  assert.equal(
    calculator.calculateHourlyRate(7500, 173.2),
    7500 / 173.2,
  );
});

test("calculates project price from hourly rate and project hours", () => {
  assert.equal(
    calculator.calculateProjectPrice(50, 80),
    4000,
  );
});

test("calculates tax reserve", () => {
  assert.equal(
    calculator.calculateTaxReserve(7500, 20),
    1500,
  );
});

test("calculates monthly profit after expenses and tax reserve", () => {
  assert.equal(
    calculator.calculateMonthlyProfit(7500, 1000, 1500),
    5000,
  );
});

test("calculates a complete freelance quote", () => {
  const result = calculator.calculateFreelanceQuote({
    desiredMonthlyIncome: 5000,
    monthlyBusinessExpenses: 1000,
    weeklyBillableHours: 40,
    taxReservePercentage: 20,
    estimatedProjectHours: 80,
  });

  assert.deepEqual(result, {
    monthlyBillableHours: 173.2,
    requiredMonthlyRevenue: 7500,
    hourlyRate: 7500 / 173.2,
    projectPrice: (7500 / 173.2) * 80,
    taxReserve: 1500,
    monthlyProfit: 5000,
  });
});

test("allows zero values where division is not attempted", () => {
  assert.equal(
    calculator.calculateRequiredMonthlyRevenue(0, 0, 0),
    0,
  );
  assert.equal(calculator.calculateProjectPrice(0, 80), 0);
  assert.equal(calculator.calculateTaxReserve(0, 20), 0);
});

test("rejects negative inputs", () => {
  assert.throws(
    () => calculator.calculateMonthlyBillableHours(-1),
    RangeError,
  );
  assert.throws(
    () => calculator.calculateRequiredMonthlyRevenue(-1, 0, 20),
    RangeError,
  );
  assert.throws(
    () => calculator.calculateProjectPrice(50, -1),
    RangeError,
  );
});

test("rejects non-finite and non-number inputs", () => {
  assert.throws(
    () => calculator.calculateMonthlyBillableHours(Number.NaN),
    TypeError,
  );
  assert.throws(
    () => calculator.calculateMonthlyBillableHours("40"),
    TypeError,
  );
  assert.throws(
    () => calculator.calculateHourlyRate(Infinity, 40),
    TypeError,
  );
});

test("rejects tax reserve percentages of 100 or more", () => {
  assert.throws(
    () => calculator.calculateRequiredMonthlyRevenue(5000, 1000, 100),
    RangeError,
  );
  assert.throws(
    () => calculator.calculateTaxReserve(7500, 101),
    RangeError,
  );
});

test("prevents division by zero for monthly billable hours", () => {
  assert.throws(
    () => calculator.calculateHourlyRate(7500, 0),
    RangeError,
  );
  assert.throws(
    () =>
      calculator.calculateFreelanceQuote({
        desiredMonthlyIncome: 5000,
        monthlyBusinessExpenses: 1000,
        weeklyBillableHours: 0,
        taxReservePercentage: 20,
        estimatedProjectHours: 80,
      }),
    RangeError,
  );
});