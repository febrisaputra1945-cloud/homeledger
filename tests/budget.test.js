// Tests for the budget arithmetic: every figure the site shows is computed
// here, so the tests pin the November numbers and the relationships that
// must hold in every month.
import test from 'node:test';
import assert from 'node:assert/strict';
import { buildTransactions, CATEGORIES, GOALS, MONTH_KEYS, SAVINGS_MONTHLY } from '../app/data.js';
import { categoryTotals, expensesForMonth, fiftyThirtyTwenty, fmtDate, fmtMoney, fmtMoney0, goalProgress, goalsSummary, incomeForMonth, monthSummary, monthlyHistory, planCheck, topCategories } from '../app/budget.js';

const txs = buildTransactions();

test('November 2026: income, spending, savings and remainder', () => {
  const s = monthSummary(txs, '2026-11');
  assert.equal(s.income, 7240);
  assert.equal(s.expenses, 4620.28);
  assert.equal(s.savings, 1200);
  assert.equal(s.remaining, 1419.72);
  assert.equal(Math.round((s.income - s.expenses - s.savings) * 100) / 100, s.remaining);
});

test('November: dining and shopping are the only over-budget categories', () => {
  const s = monthSummary(txs, '2026-11');
  assert.deepEqual(s.over.map((o) => o.id).sort(), ['dining', 'shopping']);
  assert.equal(s.over.find((o) => o.id === 'dining').overBy, 36);
  assert.equal(s.over.find((o) => o.id === 'shopping').overBy, 45.49);
});

test('every month balances: income = spending + savings + remainder', () => {
  for (const key of MONTH_KEYS) {
    const s = monthSummary(txs, key);
    const recomputed = Math.round((s.income - s.expenses - s.savings) * 100) / 100;
    assert.equal(recomputed, s.remaining, key);
    assert.ok(s.income > s.expenses, `${key}: income must exceed spending`);
    assert.ok(s.remaining > 0, `${key}: the household keeps a surplus`);
  }
});

test('category totals sum to the month total', () => {
  for (const key of MONTH_KEYS) {
    const byCat = categoryTotals(txs, key);
    const sum = Object.values(byCat).reduce((a, b) => a + b, 0);
    assert.equal(Math.round(sum * 100) / 100, expensesForMonth(txs, key), key);
    assert.deepEqual(Object.keys(byCat).sort(), CATEGORIES.map((c) => c.id).sort());
  }
});

test('income is salaries plus freelance, and freelance varies by month', () => {
  assert.equal(incomeForMonth(txs, '2026-06'), 7220);
  assert.equal(incomeForMonth(txs, '2026-09'), 7300);
  const freelances = MONTH_KEYS.map((k) => incomeForMonth(txs, k) - 7040);
  assert.ok(new Set(freelances).size > 1, 'freelance income must vary');
});

test('savings goals: progress, remainder and months to go', () => {
  const g = goalsSummary(GOALS);
  assert.equal(g.totalTarget, 12000 + 3500 + 9000 + 25000 + 6000);
  assert.equal(g.totalSaved, 8450 + 2150 + 3200 + 6800 + 1100);
  assert.equal(g.totalMonthly, SAVINGS_MONTHLY);
  assert.equal(g.totalMonthly, 1200);
  const emergency = goalProgress(GOALS[0]);
  assert.equal(emergency.pct, 70);
  assert.equal(emergency.left, 3550);
  assert.equal(emergency.monthsLeft, 9);
  const vacation = goalProgress(GOALS[1]);
  assert.equal(vacation.pct, 61);
});

test('the 50/30/20 check adds up to income', () => {
  const r = fiftyThirtyTwenty(txs, '2026-11');
  const parts = Math.round((r.needs + r.wants + r.savings + r.unallocated) * 100) / 100;
  assert.equal(parts, r.income);
  // Whole-percent rounding can move the four rounded shares by a point.
  const shareSum = r.needsPct + r.wantsPct + r.savingsPct + r.unallocatedPct;
  assert.ok(shareSum >= 99 && shareSum <= 101, `shares sum to ${shareSum}`);
  assert.equal(r.needs, 3838.55);
  assert.equal(r.wants, 781.73);
  assert.equal(r.needsPct, 53);
  assert.equal(r.wantsPct, 11);
  assert.equal(r.savingsPct, 17);
});

test('planCheck: a plan that fits, and one that overspends', () => {
  const plan = Object.fromEntries(CATEGORIES.map((c) => [c.id, c.budget]));
  plan.savings = 1200;
  const ok = planCheck(7240, plan);
  assert.equal(ok.totalPlanned, 4905);
  assert.equal(ok.remaining, 1135);
  assert.equal(ok.over, false);
  const bad = planCheck(7240, { ...plan, savings: 3000 });
  assert.equal(bad.over, true);
  assert.ok(bad.remaining < 0);
});

test('top categories are ordered by spending', () => {
  const top = topCategories(txs, '2026-11', 3);
  assert.deepEqual(top.map((t) => t.id), ['housing', 'groceries', 'transport']);
  assert.ok(top[0].spent >= top[1].spent && top[1].spent >= top[2].spent);
});

test('six-month history has one row per month, in order', () => {
  const h = monthlyHistory(txs);
  assert.equal(h.length, 6);
  assert.deepEqual(h.map((x) => x.month), MONTH_KEYS);
  for (const row of h) {
    const recomputed = Math.round((row.income - row.expenses - row.savings) * 100) / 100;
    assert.equal(recomputed, row.remaining);
  }
});

test('money and date formatting', () => {
  assert.equal(fmtMoney(4620.28), '$4,620.28');
  assert.equal(fmtMoney(-36), '−$36.00');
  assert.equal(fmtMoney0(12000), '$12,000');
  assert.equal(fmtDate('2026-11-27'), 'Nov 27, 2026');
});
