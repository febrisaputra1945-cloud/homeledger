// HomeLedger budget math: pure functions over the transaction list.
// Nothing here touches the DOM, so every figure the site shows can be
// unit-tested in Node. All money is in USD, rounded to cents at display
// time only (sums keep full precision until formatted).

import { CATEGORIES, GOALS, MONTH_KEYS, SAVINGS_MONTHLY, categoryById } from './data.js';

export const round2 = (n) => Math.round(n * 100) / 100;
export const sum = (xs) => xs.reduce((a, b) => a + b, 0);

// --- per-month totals -------------------------------------------------------

export function transactionsForMonth(txs, month) {
  return txs.filter((t) => t.month === month);
}

export function incomeForMonth(txs, month) {
  return round2(sum(transactionsForMonth(txs, month).filter((t) => t.kind === 'income').map((t) => t.amount)));
}

export function expensesForMonth(txs, month) {
  return round2(sum(transactionsForMonth(txs, month).filter((t) => t.kind === 'expense').map((t) => t.amount)));
}

// { categoryId: spent } for one month, every category present (0 when none).
export function categoryTotals(txs, month) {
  const out = {};
  for (const c of CATEGORIES) out[c.id] = 0;
  for (const t of transactionsForMonth(txs, month)) {
    if (t.kind === 'expense' && t.category in out) out[t.category] = round2(out[t.category] + t.amount);
  }
  return out;
}

// The month's whole picture: income, spending, the savings plan, and what
// is left unallocated.
export function monthSummary(txs, month) {
  const income = incomeForMonth(txs, month);
  const expenses = expensesForMonth(txs, month);
  const savings = SAVINGS_MONTHLY;
  const remaining = round2(income - expenses - savings);
  const byCat = categoryTotals(txs, month);
  const over = CATEGORIES.filter((c) => byCat[c.id] > c.budget)
    .map((c) => ({ ...c, spent: byCat[c.id], overBy: round2(byCat[c.id] - c.budget) }));
  const under = CATEGORIES.filter((c) => byCat[c.id] <= c.budget)
    .map((c) => ({ ...c, spent: byCat[c.id], underBy: round2(c.budget - byCat[c.id]) }));
  return { month, income, expenses, savings, remaining, byCat, over, under };
}

// --- savings goals ----------------------------------------------------------

export function goalProgress(goal) {
  const pct = Math.min(100, Math.round((goal.saved / goal.target) * 100));
  const left = round2(Math.max(0, goal.target - goal.saved));
  const monthsLeft = goal.monthly > 0 ? Math.ceil(left / goal.monthly) : null;
  return { ...goal, pct, left, monthsLeft };
}

export function goalsSummary(goals = GOALS) {
  const totalTarget = sum(goals.map((g) => g.target));
  const totalSaved = sum(goals.map((g) => g.saved));
  const totalMonthly = sum(goals.map((g) => g.monthly));
  return {
    totalTarget, totalSaved, totalMonthly,
    pct: totalTarget > 0 ? Math.round((totalSaved / totalTarget) * 100) : 0,
    goals: goals.map(goalProgress),
  };
}

// --- the 50/30/20 rule -------------------------------------------------------
// Needs: housing, groceries, transport, utilities, health, kids.
// Wants: dining, entertainment, subscriptions, shopping, personal.
// Savings: the monthly savings plan (plus any unallocated remainder the
// household chooses to save — reported separately, never silently added).
const NEEDS = ['housing', 'groceries', 'transport', 'utilities', 'health', 'kids'];
const WANTS = ['dining', 'entertainment', 'subscriptions', 'shopping', 'personal'];

export function fiftyThirtyTwenty(txs, month) {
  const s = monthSummary(txs, month);
  const needs = round2(sum(NEEDS.map((id) => s.byCat[id] || 0)));
  const wants = round2(sum(WANTS.map((id) => s.byCat[id] || 0)));
  const savings = s.savings;
  const unallocated = s.remaining;
  const pct = (n) => (s.income > 0 ? Math.round((n / s.income) * 100) : 0);
  return {
    income: s.income, needs, wants, savings, unallocated,
    needsPct: pct(needs), wantsPct: pct(wants), savingsPct: pct(savings), unallocatedPct: pct(unallocated),
    needsTarget: 50, wantsTarget: 30, savingsTarget: 20,
  };
}

// --- planner -----------------------------------------------------------------
// Given a monthly income and a per-category budget plan, how does it land?
// Returns the plan's totals and whether each category is over its own
// budget line (the planner never hides an over-budget line).
export function planCheck(income, plan) {
  const entries = CATEGORIES.map((c) => {
    const planned = Math.max(0, Number(plan[c.id]) || 0);
    return { ...c, planned };
  });
  const totalPlanned = round2(sum(entries.map((e) => e.planned)));
  const savings = Math.max(0, Number(plan.savings) || 0);
  const remaining = round2(income - totalPlanned - savings);
  return { income, entries, totalPlanned, savings, remaining, over: remaining < 0 };
}

// --- history ------------------------------------------------------------------
export function monthlyHistory(txs) {
  return MONTH_KEYS.map((key) => {
    const s = monthSummary(txs, key);
    return { month: key, income: s.income, expenses: s.expenses, savings: s.savings, remaining: s.remaining };
  });
}

export function topCategories(txs, month, n = 5) {
  const byCat = categoryTotals(txs, month);
  return CATEGORIES.map((c) => ({ ...c, spent: byCat[c.id] || 0 }))
    .sort((a, b) => b.spent - a.spent)
    .slice(0, n);
}

// --- formatting ---------------------------------------------------------------
export function fmtMoney(n) {
  const neg = n < 0;
  const abs = Math.abs(n);
  return `${neg ? '−' : ''}$${abs.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}
export function fmtMoney0(n) {
  const neg = n < 0;
  const abs = Math.abs(n);
  return `${neg ? '−' : ''}$${Math.round(abs).toLocaleString('en-US')}`;
}
export function fmtDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  const names = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${names[m - 1]} ${d}, ${y}`;
}
export function clampPct(p) {
  return Math.max(0, Math.min(100, p));
}
