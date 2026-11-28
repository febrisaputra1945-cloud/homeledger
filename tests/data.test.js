// Tests for the dataset's internal consistency: the site computes every
// total from these transactions, so the data itself must be sound —
// complete months, known categories, valid dates and amounts, unique ids,
// and goals whose monthly plan adds up to the savings plan.
import test from 'node:test';
import assert from 'node:assert/strict';
import { buildTransactions, CATEGORIES, GOALS, MONTH_KEYS, RECURRING, SAVINGS_MONTHLY, UPCOMING_BILLS, VARIABLE, categoryById } from '../app/data.js';

const txs = buildTransactions();
const catIds = new Set(CATEGORIES.map((c) => c.id));

test('six months of data, every month present', () => {
  assert.deepEqual(MONTH_KEYS, ['2026-06', '2026-07', '2026-08', '2026-09', '2026-10', '2026-11']);
  for (const key of MONTH_KEYS) {
    assert.ok(txs.some((t) => t.month === key), `${key} has transactions`);
    assert.ok((VARIABLE[key] || []).length >= 20, `${key} has at least 20 variable purchases`);
  }
});

test('263 transactions, all with unique ids and valid fields', () => {
  assert.equal(txs.length, 263);
  const ids = new Set(txs.map((t) => t.id));
  assert.equal(ids.size, txs.length, 'transaction ids are unique');
  for (const t of txs) {
    assert.match(t.date, /^\d{4}-\d{2}-\d{2}$/, `${t.id} date`);
    assert.equal(t.date.slice(0, 7), t.month, `${t.id} date matches its month`);
    assert.ok(Number.isFinite(t.amount) && t.amount > 0, `${t.id} amount`);
    assert.ok(t.merchant && t.merchant.length > 0, `${t.id} merchant`);
    assert.ok(t.kind === 'income' || t.kind === 'expense', `${t.id} kind`);
    if (t.kind === 'expense') assert.ok(catIds.has(t.category), `${t.id} category ${t.category} is known`);
    else assert.equal(t.category, 'income');
  }
});

test('every expense category has a budget, a colour and a label', () => {
  assert.equal(CATEGORIES.length, 11);
  for (const c of CATEGORIES) {
    assert.ok(c.budget > 0, `${c.id} budget`);
    assert.match(c.color, /^#[0-9a-f]{6}$/, `${c.id} colour`);
    assert.ok(c.label.length > 0);
  }
  const budgets = CATEGORIES.reduce((s, c) => s + c.budget, 0);
  assert.equal(budgets, 4905);
});

test('recurring bills repeat every month', () => {
  assert.equal(RECURRING.length, 13);
  for (const key of MONTH_KEYS) {
    for (const r of RECURRING) {
      assert.ok(txs.some((t) => t.month === key && t.merchant === r.merchant && t.amount === r.amount && t.recurring === true),
        `${key} repeats ${r.merchant}`);
    }
  }
});

test('savings goals are consistent with the monthly plan', () => {
  assert.equal(GOALS.length, 5);
  const monthly = GOALS.reduce((s, g) => s + g.monthly, 0);
  assert.equal(monthly, SAVINGS_MONTHLY);
  for (const g of GOALS) {
    assert.ok(g.target > 0 && g.saved >= 0 && g.saved < g.target, `${g.id} saved is below its target`);
    assert.ok(g.monthly > 0, `${g.id} has a monthly contribution`);
    assert.ok(g.detail.length > 0, `${g.id} says what it is for`);
  }
});

test('upcoming bills name real categories', () => {
  assert.ok(UPCOMING_BILLS.length >= 4);
  for (const b of UPCOMING_BILLS) {
    assert.ok(categoryById(b.category), `${b.name} category`);
    assert.ok(b.amount > 0 && b.dueDay >= 1 && b.dueDay <= 31);
  }
});

test('income sources: two salaries every month', () => {
  for (const key of MONTH_KEYS) {
    const income = txs.filter((t) => t.month === key && t.kind === 'income');
    assert.equal(income.length, 3, `${key} has two salaries plus freelance`);
    assert.ok(income.some((t) => t.merchant.includes('Maya')));
    assert.ok(income.some((t) => t.merchant.includes('Daniel')));
    assert.ok(income.some((t) => t.merchant.includes('Freelance')));
  }
});
