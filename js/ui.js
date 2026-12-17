import { formatCurrency, formatNumber, getCurrencySymbol } from "./format.js";

const resultIds = {
  monthlyBillableHours: "monthly-hours",
  requiredMonthlyRevenue: "required-revenue",
  hourlyRate: "hourly-rate",
  projectPrice: "project-price",
  taxReserve: "tax-reserve",
  monthlyProfit: "monthly-profit",
};

function setText(id, value) {
  const element = document.getElementById(id);
  if (!element) {
    throw new Error(`Missing UI element: #${id}`);
  }
  element.textContent = value;
}

function createHistoryMetric(label, value) {
  const container = document.createElement("div");
  const labelElement = document.createElement("small");
  const valueElement = document.createElement("strong");

  labelElement.textContent = label;
  valueElement.textContent = value;
  container.append(labelElement, valueElement);
  return container;
}

export function renderResults(results, currency) {
  if (!results) {
    for (const id of Object.values(resultIds)) {
      setText(id, "—");
    }
    return;
  }

  setText(
    resultIds.monthlyBillableHours,
    `${formatNumber(results.monthlyBillableHours)} hrs`,
  );
  setText(
    resultIds.requiredMonthlyRevenue,
    formatCurrency(results.requiredMonthlyRevenue, currency),
  );
  setText(
    resultIds.hourlyRate,
    formatCurrency(results.hourlyRate, currency),
  );
  setText(
    resultIds.projectPrice,
    formatCurrency(results.projectPrice, currency),
  );
  setText(
    resultIds.taxReserve,
    formatCurrency(results.taxReserve, currency),
  );
  setText(
    resultIds.monthlyProfit,
    formatCurrency(results.monthlyProfit, currency),
  );
}

export function renderHistory(history, currency) {
  const historyList = document.getElementById("history-list");
  if (!historyList) {
    throw new Error("Missing UI element: #history-list");
  }

  historyList.replaceChildren();

  if (history.length === 0) {
    const emptyState = document.createElement("div");
    const title = document.createElement("strong");
    const copy = document.createElement("span");
    emptyState.className = "history-empty";
    title.textContent = "No saved calculations yet";
    copy.textContent = "Your completed estimates will appear here.";
    emptyState.append(title, copy);
    historyList.append(emptyState);
    return;
  }

  for (const entry of history) {
    const item = document.createElement("article");
    const content = document.createElement("div");
    const header = document.createElement("div");
    const icon = document.createElement("span");
    const heading = document.createElement("div");
    const title = document.createElement("strong");
    const date = document.createElement("small");
    const values = document.createElement("div");
    const deleteButton = document.createElement("button");

    item.className = "history-item";
    header.className = "history-item-header";
    values.className = "history-values";
    deleteButton.className = "history-delete";
    deleteButton.type = "button";
    deleteButton.dataset.historyId = entry.id;
    deleteButton.setAttribute("aria-label", "Delete this calculation");
    deleteButton.textContent = "×";

    icon.textContent = entry.currency;
    title.textContent = formatCurrency(entry.results.projectPrice, entry.currency);
    date.textContent = new Intl.DateTimeFormat("en-US", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(entry.createdAt));

    heading.append(title, date);
    header.append(icon, heading);
    values.append(
      createHistoryMetric(
        "Hourly rate",
        formatCurrency(entry.results.hourlyRate, entry.currency),
      ),
      createHistoryMetric(
        "Monthly profit",
        formatCurrency(entry.results.monthlyProfit, entry.currency),
      ),
    );
    content.append(header, values);
    item.append(content, deleteButton);
    historyList.append(item);
  }
}

export function updateCurrencySymbols(currency) {
  const symbol = getCurrencySymbol(currency);
  for (const prefix of document.querySelectorAll("[data-currency-prefix]")) {
    prefix.textContent = symbol;
  }
}

export function showError(message) {
  const errorElement = document.getElementById("form-error");
  if (!errorElement) {
    throw new Error("Missing UI element: #form-error");
  }
  errorElement.textContent = message;
  errorElement.hidden = false;
}

export function clearError() {
  const errorElement = document.getElementById("form-error");
  if (!errorElement) {
    throw new Error("Missing UI element: #form-error");
  }
  errorElement.textContent = "";
  errorElement.hidden = true;
}

export function setCalculateButtonState(isLoading) {
  const button = document.getElementById("calculate-button");
  if (!button) {
    throw new Error("Missing UI element: #calculate-button");
  }
  button.disabled = isLoading;
  button.querySelector("span").textContent = isLoading
    ? "Calculating..."
    : "Calculate my rate";
}

export function showToast(message) {
  const toast = document.getElementById("toast");
  if (!toast) {
    throw new Error("Missing UI element: #toast");
  }

  toast.textContent = message;
  toast.hidden = false;
  window.clearTimeout(showToast.timeoutId);
  showToast.timeoutId = window.setTimeout(() => {
    toast.hidden = true;
  }, 2600);
}