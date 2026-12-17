import {
  clearHistory as clearStoredHistory,
  loadHistory as loadStoredHistory,
  saveHistory as saveStoredHistory,
} from "./storage.js";

const MAX_HISTORY_ITEMS = 20;

function createId(now) {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `${now.getTime()}-${Math.random().toString(36).slice(2)}`;
}

export function createHistoryEntry(inputs, results, currency, now = new Date()) {
  if (!(now instanceof Date) || Number.isNaN(now.getTime())) {
    throw new TypeError("A valid date is required for a history entry.");
  }

  return {
    id: createId(now),
    createdAt: now.toISOString(),
    currency,
    inputs: { ...inputs },
    results: { ...results },
  };
}

export function getHistory() {
  return loadStoredHistory();
}

export function addHistoryEntry(entry) {
  if (!entry || typeof entry !== "object") {
    throw new TypeError("A history entry is required.");
  }

  const history = loadStoredHistory();
  const nextHistory = [entry, ...history].slice(0, MAX_HISTORY_ITEMS);
  saveStoredHistory(nextHistory);
  return nextHistory;
}

export function deleteHistoryEntry(id) {
  if (typeof id !== "string" || id.length === 0) {
    throw new TypeError("A valid history entry ID is required.");
  }

  const history = loadStoredHistory();
  const nextHistory = history.filter((entry) => entry.id !== id);
  saveStoredHistory(nextHistory);
  return nextHistory;
}

export function clearHistory() {
  clearStoredHistory();
}