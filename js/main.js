import { calculateFreelanceQuote } from "./calculator.js";
import {
  addHistoryEntry,
  clearHistory,
  createHistoryEntry,
  deleteHistoryEntry,
  getHistory,
} from "./history.js";
import {
  clearError,
  renderHistory,
  renderResults,
  setCalculateButtonState,
  showError,
  showToast,
  updateCurrencySymbols,
} from "./ui.js";

const form = document.getElementById("calculator-form");
const currencySelect = document.getElementById("currency");
const historyList = document.getElementById("history-list");
const clearHistoryButton = document.getElementById("clear-history-button");

let currentResults = null;
let currentCurrency = currencySelect.value;

function readNumber(input) {
  const rawValue = input.value.trim();
  if (rawValue === "") {
    throw new TypeError(`${input.labels[0].textContent} is required.`);
  }
  const value = Number(rawValue);
  if (!Number.isFinite(value)) {
    throw new TypeError(`${input.labels[0].textContent} must be a number.`);
  }
  return value;
}

function readInputs() {
  return {
    desiredMonthlyIncome: readNumber(
      document.getElementById("desired-income"),
    ),
    monthlyBusinessExpenses: readNumber(
      document.getElementById("monthly-expenses"),
    ),
    weeklyBillableHours: readNumber(document.getElementById("weekly-hours")),
    taxReservePercentage: readNumber(document.getElementById("tax-rate")),
    estimatedProjectHours: readNumber(
      document.getElementById("project-hours"),
    ),
  };
}

function handleCalculation(event) {
  event.preventDefault();
  clearError();
  setCalculateButtonState(true);

  try {
    const inputs = readInputs();
    currentResults = calculateFreelanceQuote(inputs);
    renderResults(currentResults, currentCurrency);

    try {
      const entry = createHistoryEntry(
        inputs,
        currentResults,
        currentCurrency,
      );
      addHistoryEntry(entry);
      renderHistory(getHistory(), currentCurrency);
      showToast("Estimate calculated and saved.");
    } catch (historyError) {
      console.error("History update failed:", historyError);
      showError(
        "Your estimate was calculated, but it could not be saved to history.",
      );
    }
  } catch (error) {
    if (!(error instanceof TypeError) && !(error instanceof RangeError)) {
      console.error("Calculation failed:", error);
    }
    showError(error.message || "Please check your inputs and try again.");
  } finally {
    setCalculateButtonState(false);
  }
}

function handleCurrencyChange() {
  currentCurrency = currencySelect.value;
  updateCurrencySymbols(currentCurrency);
  renderResults(currentResults, currentCurrency);

  try {
    renderHistory(getHistory(), currentCurrency);
  } catch (error) {
    console.error("History display failed:", error);
    showError("Calculation history could not be loaded.");
  }
}

function handleReset() {
  currentResults = null;
  clearError();
  renderResults(null, currentCurrency);

  window.setTimeout(() => {
    currentCurrency = currencySelect.value;
    updateCurrencySymbols(currentCurrency);
  }, 0);
}

function handleHistoryClick(event) {
  const deleteButton = event.target.closest("[data-history-id]");
  if (!deleteButton) {
    return;
  }

  try {
    deleteHistoryEntry(deleteButton.dataset.historyId);
    renderHistory(getHistory(), currentCurrency);
    showToast("Calculation removed.");
  } catch (error) {
    console.error("History deletion failed:", error);
    showError("The calculation could not be deleted.");
  }
}

function handleClearHistory() {
  try {
    clearHistory();
    renderHistory([], currentCurrency);
    showToast("Calculation history cleared.");
  } catch (error) {
    console.error("History clearing failed:", error);
    showError("Calculation history could not be cleared.");
  }
}

function initialize() {
  form.addEventListener("submit", handleCalculation);
  form.addEventListener("reset", handleReset);
  currencySelect.addEventListener("change", handleCurrencyChange);
  historyList.addEventListener("click", handleHistoryClick);
  clearHistoryButton.addEventListener("click", handleClearHistory);

  updateCurrencySymbols(currentCurrency);
  renderResults(null, currentCurrency);

  try {
    renderHistory(getHistory(), currentCurrency);
  } catch (error) {
    console.error("History initialization failed:", error);
    showError("Calculation history could not be loaded.");
  }
}

initialize();