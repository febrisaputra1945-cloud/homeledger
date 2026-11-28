// HomeLedger boot: state, hash routing, and every control's behaviour.
// The site is a single page; routes are hashes (#/, #/income, #/expenses,
// #/categories, #/goals, #/planner, #/reports), so each section is reached
// by a link and the back button works. All state lives in memory: adding,
// editing or deleting a transaction, filtering, month navigation, goal
// contributions and the planner all re-render from the same transaction
// list, so the dashboard, categories and reports can never disagree.
//
// Nothing is fetched: the data ships in data.js. Reset restores the
// household's original figures.

import { CATEGORIES, CURRENT_MONTH, GOALS, MONTH_KEYS, SAVINGS_MONTHLY, buildTransactions, monthLabel } from './data.js';
import { renderCategories, renderDashboard, renderExpenses, renderGoals, renderIncome, renderPlanner, renderReports } from './views.js';
import { fmtMoney, incomeForMonth } from './budget.js';

const app = document.getElementById('app');
const navLinks = [...document.querySelectorAll('[data-route]')];

const state = {
  txs: buildTransactions(),
  month: CURRENT_MONTH,
  goals: GOALS.map((g) => ({ ...g })),
  expenseFilter: { category: '', q: '' },
  editingId: null,
  plan: null,
  planSaved: false,
};

function defaultPlan() {
  const p = { income: incomeForMonth(state.txs, CURRENT_MONTH), savings: SAVINGS_MONTHLY };
  for (const c of CATEGORIES) p[c.id] = c.budget;
  return p;
}
state.plan = defaultPlan();
// The budgets the household started with, so "Reset to this month" can
// put the planner (and the category bars) back exactly.
const ORIGINAL_BUDGETS = Object.fromEntries(CATEGORIES.map((c) => [c.id, c.budget]));

const ROUTES = {
  '/': { title: 'Overview', render: renderDashboard },
  '/income': { title: 'Income', render: renderIncome },
  '/expenses': { title: 'Expenses', render: renderExpenses },
  '/categories': { title: 'Expenses by category', render: renderCategories },
  '/goals': { title: 'Savings goals', render: renderGoals },
  '/planner': { title: 'Budget planner', render: renderPlanner },
  '/reports': { title: 'Monthly reports', render: renderReports },
};

function route() {
  const hash = location.hash.replace(/^#/, '') || '/';
  const path = hash.split('?')[0] || '/';
  return ROUTES[path] ? path : '/';
}

function render() {
  const path = route();
  const view = ROUTES[path];
  app.innerHTML = view.render(state);
  document.title = `${view.title} — HomeLedger`;
  for (const a of navLinks) a.setAttribute('aria-current', a.dataset.route === path ? 'page' : 'false');
  const notice = document.getElementById('flash');
  if (notice) notice.remove();
}

function flash(message) {
  const old = document.getElementById('flash');
  if (old) old.remove();
  const div = document.createElement('div');
  div.id = 'flash';
  div.className = 'flash';
  div.setAttribute('role', 'status');
  div.textContent = message;
  app.prepend(div);
}

function nextTxnId() {
  let n = state.txs.length;
  let id = `u${String(n + 1).padStart(4, '0')}`;
  while (state.txs.some((t) => t.id === id)) { n += 1; id = `u${String(n + 1).padStart(4, '0')}`; }
  return id;
}

function readForm(form) {
  const data = {};
  for (const el of new FormData(form).entries()) data[el[0]] = el[1];
  return data;
}

// --- actions (event delegation on #app) --------------------------------------

app.addEventListener('click', (event) => {
  const el = event.target.closest('[data-action]');
  if (!el) return;
  const action = el.dataset.action;
  if (action === 'month') {
    if (el.dataset.month) { state.month = el.dataset.month; state.editingId = null; render(); }
  } else if (action === 'clear-filters') {
    state.expenseFilter = { category: '', q: '' };
    render();
  } else if (action === 'filter-cat') {
    event.preventDefault();
    state.expenseFilter = { category: el.dataset.cat || '', q: '' };
    location.hash = '#/expenses';
    render();
  } else if (action === 'edit-txn') {
    state.editingId = el.dataset.id;
    render();
    const form = app.querySelector('[data-form="expense"]');
    if (form) form.scrollIntoView({ block: 'start' });
  } else if (action === 'del-txn') {
    const txn = state.txs.find((t) => t.id === el.dataset.id);
    if (!txn) return;
    state.txs = state.txs.filter((t) => t.id !== el.dataset.id);
    if (state.editingId === el.dataset.id) state.editingId = null;
    render();
    flash(`${txn.merchant} (${fmtMoney(txn.amount)}) deleted. Totals updated everywhere.`);
  } else if (action === 'cancel-edit') {
    state.editingId = null;
    render();
  } else if (action === 'reset-plan') {
    for (const c of CATEGORIES) c.budget = ORIGINAL_BUDGETS[c.id];
    state.plan = defaultPlan();
    state.planSaved = false;
    render();
    flash('Planner reset to this month\u2019s budgets.');
  } else if (action === 'print') {
    window.print();
  }
});

app.addEventListener('change', (event) => {
  const el = event.target.closest('[data-filter]');
  if (!el) return;
  state.expenseFilter[el.dataset.filter] = el.value;
  render();
  // Keep the focus where the user was typing after re-render.
  const again = app.querySelector(`[data-filter="${el.dataset.filter}"]`);
  if (again) { again.focus(); if (again.type === 'search') again.setSelectionRange(again.value.length, again.value.length); }
});

app.addEventListener('input', (event) => {
  const el = event.target.closest('[data-filter="q"]');
  if (!el) return;
  state.expenseFilter.q = el.value;
  // Re-render the list live, but debounce so typing stays smooth.
  clearTimeout(state._qTimer);
  state._qTimer = setTimeout(() => {
    render();
    const again = app.querySelector('[data-filter="q"]');
    if (again) { again.focus(); again.setSelectionRange(again.value.length, again.value.length); }
  }, 250);
});

app.addEventListener('submit', (event) => {
  const form = event.target.closest('form[data-form]');
  if (!form) return;
  event.preventDefault();
  const data = readForm(form);
  const kind = form.dataset.form;
  if (kind === 'expense') {
    const amount = Math.round(Number(data.amount) * 100) / 100;
    if (!Number.isFinite(amount) || amount <= 0) { flash('Enter an amount above $0.'); return; }
    const month = (data.date || state.month).slice(0, 7);
    if (data.id) {
      const txn = state.txs.find((t) => t.id === data.id);
      if (!txn) return;
      txn.date = data.date; txn.merchant = data.merchant.trim(); txn.category = data.category; txn.amount = amount; txn.month = month;
      state.editingId = null;
      render();
      flash(`Updated ${txn.merchant} to ${fmtMoney(amount)}.`);
    } else {
      state.txs.push({ id: nextTxnId(), month, date: data.date, merchant: data.merchant.trim(), category: data.category, amount, kind: 'expense' });
      if (month !== state.month) state.month = month;
      render();
      flash(`Added ${data.merchant.trim()} (${fmtMoney(amount)}) to ${monthLabel(month)}.`);
    }
  } else if (kind === 'income') {
    const amount = Math.round(Number(data.amount) * 100) / 100;
    if (!Number.isFinite(amount) || amount <= 0) { flash('Enter an amount above $0.'); return; }
    const month = (data.date || state.month).slice(0, 7);
    state.txs.push({ id: nextTxnId(), month, date: data.date, merchant: data.merchant.trim(), category: 'income', amount, kind: 'income' });
    if (month !== state.month) state.month = month;
    render();
    flash(`Added income ${data.merchant.trim()} (${fmtMoney(amount)}).`);
  } else if (kind === 'contribute') {
    const amount = Math.round(Number(data.amount) * 100) / 100;
    if (!Number.isFinite(amount) || amount <= 0) { flash('Enter an amount above $0.'); return; }
    const goal = state.goals.find((g) => g.id === form.dataset.goal);
    if (!goal) return;
    goal.saved = Math.round((goal.saved + amount) * 100) / 100;
    render();
    flash(`${fmtMoney(amount)} added to ${goal.name} — now ${fmtMoney(goal.saved)} of ${fmtMoney(goal.target)}.`);
  } else if (kind === 'goal') {
    const target = Math.round(Number(data.target) * 100) / 100;
    const saved = Math.round((Number(data.saved) || 0) * 100) / 100;
    const monthly = Math.max(0, Math.round(Number(data.monthly) || 0));
    if (!Number.isFinite(target) || target <= 0) { flash('Enter a target above $0.'); return; }
    const colors = ['#16a34a', '#0891b2', '#7c3aed', '#ea580c', '#db2777', '#2563eb'];
    state.goals.push({
      id: `goal-${Date.now()}`,
      name: data.name.trim(), detail: data.detail.trim() || 'A new savings goal',
      target, saved, monthly, color: colors[state.goals.length % colors.length],
    });
    render();
    flash(`Goal "${data.name.trim()}" created with a ${fmtMoney(target)} target.`);
  } else if (kind === 'plan') {
    const income = Math.max(0, Math.round(Number(data.income) || 0));
    const next = { income, savings: Math.max(0, Math.round(Number(data.savings) || 0)) };
    for (const c of CATEGORIES) next[c.id] = Math.max(0, Math.round(Number(data[`cat-${c.id}`]) || 0));
    state.plan = next;
    state.planSaved = true;
    // A saved plan becomes the household's budgets: the categories page
    // and the dashboard bars follow it from here on.
    for (const c of CATEGORIES) c.budget = next[c.id];
    render();
    flash('Plan saved. The category budgets now follow it.');
  }
});

window.addEventListener('hashchange', () => { state.editingId = null; render(); });

// Keep the planner's live totals in step while the user types a budget.
app.addEventListener('input', (event) => {
  const form = event.target.closest('form[data-form="plan"]');
  if (!form || event.target.type !== 'number') return;
  const data = readForm(form);
  const next = { income: Math.max(0, Number(data.income) || 0), savings: Math.max(0, Number(data.savings) || 0) };
  for (const c of CATEGORIES) next[c.id] = Math.max(0, Number(data[`cat-${c.id}`]) || 0);
  state.plan = next;
  // Update only the two total lines, so typing does not lose focus.
  const totalEls = app.querySelectorAll('.plan-total');
  if (totalEls.length === 2) {
    const planned = Object.values(next).reduce((a, b) => a + b, 0) - next.income;
    const remaining = Math.round((next.income - planned) * 100) / 100;
    totalEls[0].querySelector('b').textContent = fmtMoney(planned);
    totalEls[1].querySelector('b').textContent = fmtMoney(Math.abs(remaining));
    const over = remaining < 0;
    for (const el of totalEls) el.classList.toggle('tone-bad', over), el.classList.toggle('tone-good', !over);
    totalEls[1].querySelector('span').textContent = over ? 'Over income by' : 'Left unallocated';
  }
});

render();
