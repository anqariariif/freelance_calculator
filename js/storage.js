const HISTORY_KEY = "freelance-calculator-history";

function getLocalStorage() {
  try {
    return window.localStorage;
  } catch (error) {
    throw new Error("Browser storage is unavailable.", { cause: error });
  }
}

export function loadHistory() {
  const localStorage = getLocalStorage();
  let storedValue;

  try {
    storedValue = localStorage.getItem(HISTORY_KEY);
  } catch (error) {
    throw new Error("Calculation history could not be read.", { cause: error });
  }

  if (storedValue === null) {
    return [];
  }

  try {
    const parsedValue = JSON.parse(storedValue);
    if (!Array.isArray(parsedValue)) {
      throw new TypeError("Stored history is not an array.");
    }
    return parsedValue;
  } catch (error) {
    throw new Error("Stored calculation history is invalid.", { cause: error });
  }
}

export function saveHistory(history) {
  if (!Array.isArray(history)) {
    throw new TypeError("History must be an array.");
  }

  const localStorage = getLocalStorage();
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
  } catch (error) {
    throw new Error("Calculation history could not be saved.", { cause: error });
  }
}

export function clearHistory() {
  const localStorage = getLocalStorage();
  try {
    localStorage.removeItem(HISTORY_KEY);
  } catch (error) {
    throw new Error("Calculation history could not be cleared.", {
      cause: error,
    });
  }
}