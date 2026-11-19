// Unit tests for the Sente calculation logic (run with: npm test)
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const C = require("../app/sente-core.js");

test("formats amounts as Uganda Shillings", () => {
  assert.equal(C.formatUGX(15000), "UGX 15,000");
  assert.equal(C.formatUGX(1250000), "UGX 1,250,000");
  assert.equal(C.formatUGX(0), "UGX 0");
  assert.equal(C.formatUGX(-5000), "-UGX 5,000");
  assert.equal(C.formatUGX(999.6), "UGX 1,000", "UGX has no cents, so amounts are rounded");
});

test("reads amounts typed by the user", () => {
  assert.equal(C.parseAmount("15,000"), 15000);
  assert.equal(C.parseAmount("UGX 2 500"), 2500);
  assert.equal(C.parseAmount(""), 0);
  assert.equal(C.parseAmount("abc"), 0);
});

test("works out months correctly across year ends", () => {
  assert.equal(C.monthKey("2026-11-16"), "2026-11");
  assert.equal(C.addMonths("2026-11", 2), "2027-01");
  assert.equal(C.addMonths("2026-01", -1), "2025-12");
  assert.equal(C.addMonths("2026-06", 0), "2026-06");
});

const sample = [
  { id: "a", date: "2026-11-02", amount: 350000, category: "rent", method: "bank", updatedAt: 1 },
  { id: "b", date: "2026-11-05", amount: 5000, category: "transport", method: "mtn", updatedAt: 1 },
  { id: "c", date: "2026-11-05", amount: 15000, category: "food", method: "cash", updatedAt: 1 },
  { id: "d", date: "2026-10-30", amount: 20000, category: "food", method: "cash", updatedAt: 1 },
  { id: "e", date: "2026-11-09", amount: 7000, category: "food", method: "cash", updatedAt: 2, deleted: true }
];

test("totals only count live expenses in the chosen month", () => {
  const nov = C.inMonth(sample, "2026-11");
  assert.equal(nov.length, 3);
  assert.equal(C.total(nov), 370000);
  assert.deepEqual(C.totalsByCategory(nov), { rent: 350000, transport: 5000, food: 15000 });
});

test("budget remaining is negative when overspent and null with no budget", () => {
  assert.equal(C.budgetRemaining(60000, 5000), 55000);
  assert.equal(C.budgetRemaining(40000, 45000), -5000);
  assert.equal(C.budgetRemaining(0, 45000), null);
});

test("restoring a backup keeps the newest copy of each expense", () => {
  const incoming = [
    { id: "b", date: "2026-11-05", amount: 6000, category: "transport", method: "mtn", updatedAt: 5 },
    { id: "c", date: "2026-11-05", amount: 1, category: "food", method: "cash", updatedAt: 0 },
    { id: "z", date: "2026-11-10", amount: 3000, category: "airtime", method: "airtel", updatedAt: 1 },
    { id: "bad", date: "16/11/2026", amount: 100 }
  ];
  const r = C.mergeExpenses(sample, incoming);
  assert.equal(r.changed, 2, "newer 'b' and new 'z' are applied; older 'c' and invalid record are ignored");
  assert.equal(r.list.find(x => x.id === "b").amount, 6000);
  assert.equal(r.list.find(x => x.id === "c").amount, 15000);
  assert.ok(r.list.some(x => x.id === "z"));
  assert.ok(!r.list.some(x => x.id === "bad"));
});

test("CSV export lists live expenses in date order", () => {
  const csv = C.toCSV(sample, id => id, id => id).split("\r\n");
  assert.equal(csv[0], '"Date","Category","Payment method","Note","Amount (UGX)"');
  assert.equal(csv.length, 5, "header + 4 live expenses (deleted one excluded)");
  assert.ok(csv[1].startsWith('"2026-10-30"'));
});
