/*
 * Sente core logic: pure functions with no browser dependencies.
 * Used by index.html in the browser and by the automated tests in Node.js
 * (tests/core.test.js), so the CI pipeline can check the app's calculations.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.SenteCore = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  const plain = new Intl.NumberFormat("en-UG", { maximumFractionDigits: 0 });

  /** Format a number as Uganda Shillings, e.g. 15000 -> "UGX 15,000". */
  function formatUGX(n) {
    const v = Math.round(Number(n) || 0);
    return (v < 0 ? "-" : "") + "UGX " + plain.format(Math.abs(v));
  }

  /** Format without the currency label, e.g. 15000 -> "15,000". */
  function formatPlain(n) {
    return plain.format(Math.round(Number(n) || 0));
  }

  /** Read a whole-shilling amount from user input such as "15,000" or "UGX 2 500". */
  function parseAmount(s) {
    return parseInt(String(s ?? "").replace(/[^\d]/g, ""), 10) || 0;
  }

  /** "2026-11-16" -> "2026-11" */
  function monthKey(isoDate) {
    return String(isoDate).slice(0, 7);
  }

  /** Move a "YYYY-MM" month key forwards or backwards by n months. */
  function addMonths(key, n) {
    const [y, m] = key.split("-").map(Number);
    const d = new Date(Date.UTC(y, m - 1 + n, 1));
    return d.getUTCFullYear() + "-" + String(d.getUTCMonth() + 1).padStart(2, "0");
  }

  /** True when a value is a valid expense record. */
  function isValidExpense(x) {
    return !!x && typeof x.id === "string" && x.id.length > 0 &&
      /^\d{4}-\d{2}-\d{2}$/.test(x.date) &&
      Number.isInteger(x.amount) && x.amount > 0;
  }

  /** Expenses that have not been deleted. */
  function liveExpenses(list) {
    return (list || []).filter(x => !x.deleted);
  }

  /** Sum of amounts for a list of expenses. */
  function total(list) {
    return (list || []).reduce((a, x) => a + (x.amount || 0), 0);
  }

  /** Live expenses that fall in a given "YYYY-MM" month. */
  function inMonth(list, key) {
    return liveExpenses(list).filter(x => monthKey(x.date) === key);
  }

  /** { categoryId: total } for a list of expenses. */
  function totalsByCategory(list) {
    const out = {};
    liveExpenses(list).forEach(x => { out[x.category] = (out[x.category] || 0) + x.amount; });
    return out;
  }

  /** Remaining budget (negative when overspent), or null when no budget is set. */
  function budgetRemaining(budget, spent) {
    return budget > 0 ? budget - spent : null;
  }

  /**
   * Merge two lists of expenses by id. When both lists contain the same id,
   * the copy with the newer updatedAt wins. Returns { list, changed }.
   */
  function mergeExpenses(current, incoming) {
    const map = new Map((current || []).map(x => [x.id, x]));
    let changed = 0;
    (incoming || []).forEach(x => {
      if (!isValidExpense(x)) return;
      const cur = map.get(x.id);
      if (!cur || (x.updatedAt || 0) > (cur.updatedAt || 0)) { map.set(x.id, x); changed++; }
    });
    return { list: [...map.values()], changed };
  }

  /** CSV text (Excel-friendly) for a list of expenses. */
  function toCSV(list, categoryName, methodName) {
    const rows = [["Date", "Category", "Payment method", "Note", "Amount (UGX)"]];
    liveExpenses(list).slice().sort((a, b) => a.date.localeCompare(b.date)).forEach(x =>
      rows.push([x.date, categoryName(x.category), methodName(x.method), x.note || "", x.amount]));
    return rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\r\n");
  }

  return { formatUGX, formatPlain, parseAmount, monthKey, addMonths, isValidExpense,
    liveExpenses, total, inMonth, totalsByCategory, budgetRemaining, mergeExpenses, toCSV };
});
