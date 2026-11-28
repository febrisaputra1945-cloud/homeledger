// HomeLedger views: one render function per route. Each takes the live
// state (transactions, month, filters, goals, plan) and returns an HTML
// string for #app. No view reads the network or the DOM outside #app;
// every number comes from budget.js over the same transaction list.

import { CATEGORIES, GOALS, MONTH_KEYS, SAVINGS_MONTHLY, UPCOMING_BILLS, categoryById, monthLabel, monthShort } from './data.js';
import { budgetBar, donutChart, goalBar, incomeExpenseBars } from './charts.js';
import { categoryTotals, expensesForMonth, fiftyThirtyTwenty, fmtDate, fmtMoney, fmtMoney0, goalProgress, goalsSummary, incomeForMonth, monthSummary, monthlyHistory, planCheck, topCategories } from './budget.js';

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function monthNav(state) {
  const idx = MONTH_KEYS.indexOf(state.month);
  const prev = idx > 0 ? MONTH_KEYS[idx - 1] : null;
  const next = idx < MONTH_KEYS.length - 1 ? MONTH_KEYS[idx + 1] : null;
  return `<div class="month-nav" role="group" aria-label="Choose month">
    <button data-action="month" data-month="${prev || ''}" ${prev ? '' : 'disabled'} aria-label="Previous month">‹ Prev</button>
    <strong>${monthLabel(state.month)}</strong>
    <button data-action="month" data-month="${next || ''}" ${next ? '' : 'disabled'} aria-label="Next month">Next ›</button>
  </div>`;
}

function summaryCards(s) {
  const card = (label, value, sub, tone = '') => `<div class="card stat ${tone}"><div class="stat-label">${label}</div><div class="stat-value">${value}</div><div class="stat-sub">${sub}</div></div>`;
  return `<section class="stats" aria-label="Month summary">
    ${card('Income', fmtMoney(s.income), 'take-home pay')}
    ${card('Spent', fmtMoney(s.expenses), 'across ' + CATEGORIES.length + ' categories')}
    ${card('Saved', fmtMoney(s.savings), 'into savings goals')}
    ${card('Left over', fmtMoney(s.remaining), s.remaining >= 0 ? 'unallocated this month' : 'over budget', s.remaining < 0 ? 'tone-bad' : 'tone-good')}
  </section>`;
}

function transactionRows(txs, { limit = 0, showMonth = false } = {}) {
  const sorted = [...txs].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  const list = limit > 0 ? sorted.slice(0, limit) : sorted;
  if (list.length === 0) return '<p class="empty">No transactions match. Try clearing the search or choosing another category.</p>';
  return `<table class="txns"><thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th><th><span class="sr">Actions</span></th></tr></thead><tbody>` +
    list.map((t) => {
      const cat = t.category === 'income' ? null : categoryById(t.category);
      const chip = t.kind === 'income'
        ? '<span class="chip chip-income">Income</span>'
        : `<span class="chip" style="--chip:${cat ? cat.color : '#64748b'}">${cat ? cat.label : t.category}</span>`;
      return `<tr>
        <td>${showMonth ? fmtDate(t.date) : fmtDate(t.date).replace(/, \d{4}$/, '')}</td>
        <td>${esc(t.merchant)}${t.recurring ? ' <span class="recurring" title="Repeats every month">↻</span>' : ''}</td>
        <td>${chip}</td>
        <td class="num ${t.kind === 'income' ? 'amt-in' : 'amt-out'}">${t.kind === 'income' ? '+' : '−'}${fmtMoney(t.amount)}</td>
        <td class="row-actions"><button data-action="edit-txn" data-id="${t.id}" aria-label="Edit ${esc(t.merchant)}">Edit</button><button data-action="del-txn" data-id="${t.id}" aria-label="Delete ${esc(t.merchant)}">Delete</button></td>
      </tr>`;
    }).join('') + '</tbody></table>';
}

// --- Dashboard ----------------------------------------------------------------

export function renderDashboard(state) {
  const s = monthSummary(state.txs, state.month);
  const top = topCategories(state.txs, state.month, 5);
  const donutItems = CATEGORIES.map((c) => ({ label: c.label, value: s.byCat[c.id] || 0, color: c.color }));
  const goals = goalsSummary(state.goals);
  const recent = [...state.txs].filter((t) => t.month === state.month).sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 8);
  const bills = UPCOMING_BILLS.map((b) => ({ ...b, cat: categoryById(b.category) }));
  return `
  <div class="page-head"><div><h1>Overview</h1><p class="lede">How the Hartono household's money moved in ${monthLabel(state.month)} — and what is left to work with.</p></div>${monthNav(state)}</div>
  ${summaryCards(s)}
  ${s.over.length > 0 ? `<div class="notice notice-warn" role="alert"><strong>Over budget:</strong> ${s.over.map((o) => `${o.label} by ${fmtMoney(o.overBy)}`).join(', ')}. The planner below shows where to pull it back from.</div>` : `<div class="notice notice-ok" role="status"><strong>On track:</strong> every category is inside its budget this month.</div>`}
  <div class="grid-2">
    <section class="card"><h2>Where the money went</h2>${donutChart(donutItems)}
      <ul class="legend">${donutItems.filter((i) => i.value > 0).sort((a, b) => b.value - a.value).map((i) => `<li><span class="dot" style="background:${i.color}"></span>${i.label}<b>${fmtMoney0(i.value)}</b></li>`).join('')}</ul>
      <p><a class="link" href="#/categories">See every category vs its budget →</a></p>
    </section>
    <section class="card"><h2>Biggest categories</h2>
      ${top.map((c) => `<div class="cat-row"><div class="cat-row-head"><span><span class="dot" style="background:${c.color}"></span>${c.label}</span><span><b>${fmtMoney(c.spent)}</b> of ${fmtMoney0(c.budget)}</span></div>${budgetBar(c.spent, c.budget)}<div class="cat-row-sub">${c.spent > c.budget ? `<span class="over">Over by ${fmtMoney(c.spent - c.budget)}</span>` : `<span class="under">${fmtMoney(c.budget - c.spent)} left</span>`}</div></div>`).join('')}
      <p><a class="link" href="#/expenses">All transactions →</a></p>
    </section>
  </div>
  <div class="grid-2">
    <section class="card"><h2>Recent transactions</h2>${transactionRows(recent)}
      <p><a class="link" href="#/expenses">See all ${state.txs.filter((t) => t.month === state.month).length} transactions this month →</a></p>
    </section>
    <section class="card"><h2>Savings goals</h2>
      ${goals.goals.slice(0, 3).map((g) => { const p = goalProgress(g); return `<div class="goal-mini"><div class="goal-mini-head"><span>${g.name}</span><span><b>${fmtMoney0(g.saved)}</b> of ${fmtMoney0(g.target)}</span></div>${goalBar(p.pct, g.color)}<div class="goal-mini-sub">${p.pct}% funded · ${fmtMoney0(p.left)} to go · about ${p.monthsLeft} months at ${fmtMoney0(g.monthly)}/mo</div></div>`; }).join('')}
      <p class="muted">${fmtMoney0(goals.totalSaved)} saved of ${fmtMoney0(goals.totalTarget)} across ${goals.goals.length} goals (${goals.pct}%).</p>
      <p><a class="link" href="#/goals">All goals and contributions →</a></p>
      <h2 class="subhead">Bills coming up</h2>
      <ul class="bills">${bills.map((b) => `<li><span><b>${esc(b.name)}</b> <span class="muted">· ${b.cat ? b.cat.label : ''}</span></span><span>${fmtMoney(b.amount)} · day ${b.dueDay} ${b.autopay ? '· autopay' : ''}</span></li>`).join('')}</ul>
    </section>
  </div>`;
}

// --- Income -------------------------------------------------------------------

export function renderIncome(state) {
  const s = monthSummary(state.txs, state.month);
  const incomeTxns = state.txs.filter((t) => t.month === state.month && t.kind === 'income').sort((a, b) => (a.date < b.date ? 1 : -1));
  const history = monthlyHistory(state.txs);
  const rows = history.map((h) => ({ label: monthShort(h.month), income: h.income, expenses: h.expenses }));
  return `
  <div class="page-head"><div><h1>Income</h1><p class="lede">Every dollar coming in — salaries and freelance work — and how steady it is month to month.</p></div>${monthNav(state)}</div>
  ${summaryCards(s)}
  <div class="grid-2">
    <section class="card"><h2>Income in ${monthLabel(state.month)}</h2>${transactionRows(incomeTxns)}
      <p class="muted">Total take-home: <b>${fmtMoney(s.income)}</b>. Salaries land on the 1st and 15th; freelance work is paid around the 25th and varies with the projects Daniel takes on.</p>
    </section>
    <section class="card"><h2>Income vs spending — last 6 months</h2>${incomeExpenseBars(rows)}
      <p class="legend-line"><span class="dot" style="background:#16a34a"></span>Income <span class="dot" style="background:#2563eb"></span>Spending</p>
      <p class="muted">Income is steady at ${fmtMoney0(Math.min(...history.map((h) => h.income)))}–${fmtMoney0(Math.max(...history.map((h) => h.income)))} a month; spending moves with the season — July's beach trip and September's back-to-school costs are the two visible bumps.</p>
    </section>
  </div>
  <section class="card"><h2>Add income</h2>
    <form data-form="income" class="form-grid">
      <label>Date <input type="date" name="date" value="${state.month}-25" required></label>
      <label>Source <input type="text" name="merchant" placeholder="e.g. Freelance — Logo design" required maxlength="80"></label>
      <label>Amount ($) <input type="number" name="amount" min="0.01" step="0.01" placeholder="250.00" required></label>
      <button type="submit">Add income</button>
    </form>
    <p class="muted">Added income appears in this month's totals, the dashboard and the reports at once.</p>
  </section>`;
}

// --- Expenses -----------------------------------------------------------------

export function renderExpenses(state) {
  const f = state.expenseFilter;
  const monthTxns = state.txs.filter((t) => t.month === state.month && t.kind === 'expense');
  const filtered = monthTxns.filter((t) => {
    if (f.category && t.category !== f.category) return false;
    if (f.q && !t.merchant.toLowerCase().includes(f.q.toLowerCase())) return false;
    return true;
  });
  const total = filtered.reduce((s, t) => s + t.amount, 0);
  const editing = state.editingId ? state.txs.find((t) => t.id === state.editingId) : null;
  return `
  <div class="page-head"><div><h1>Expenses</h1><p class="lede">Every purchase in ${monthLabel(state.month)} — filter it, search it, fix it.</p></div>${monthNav(state)}</div>
  <section class="card"><div class="filters">
    <label>Category <select data-filter="category"><option value="">All categories</option>${CATEGORIES.map((c) => `<option value="${c.id}" ${f.category === c.id ? 'selected' : ''}>${c.label}</option>`).join('')}</select></label>
    <label>Search <input type="search" data-filter="q" placeholder="Search a shop or merchant…" value="${esc(f.q)}"></label>
    <button data-action="clear-filters">Clear</button>
    <span class="filter-total">${filtered.length} of ${monthTxns.length} transactions · <b>${fmtMoney(total)}</b></span>
  </div>
  ${transactionRows(filtered, { showMonth: true })}
  </section>
  <section class="card"><h2>${editing ? `Edit transaction — ${esc(editing.merchant)}` : 'Add an expense'}</h2>
    <form data-form="expense" class="form-grid">
      ${editing ? `<input type="hidden" name="id" value="${editing.id}">` : ''}
      <label>Date <input type="date" name="date" value="${editing ? editing.date : state.month + '-28'}" required></label>
      <label>Merchant <input type="text" name="merchant" placeholder="e.g. GreenMart Supermarket" required maxlength="80" value="${editing ? esc(editing.merchant) : ''}"></label>
      <label>Category <select name="category">${CATEGORIES.map((c) => `<option value="${c.id}" ${editing && editing.category === c.id ? 'selected' : ''}>${c.label}</option>`).join('')}</select></label>
      <label>Amount ($) <input type="number" name="amount" min="0.01" step="0.01" placeholder="42.50" required value="${editing ? editing.amount : ''}"></label>
      <button type="submit">${editing ? 'Save changes' : 'Add expense'}</button>
      ${editing ? '<button type="button" data-action="cancel-edit">Cancel</button>' : ''}
    </form>
    <p class="muted">Adding, editing or deleting a transaction updates the dashboard, the category budgets and the reports immediately.</p>
  </section>`;
}

// --- Categories -----------------------------------------------------------------

export function renderCategories(state) {
  const s = monthSummary(state.txs, state.month);
  return `
  <div class="page-head"><div><h1>Expenses by category</h1><p class="lede">Each category's budget against what ${monthLabel(state.month)} actually cost — and what is left in it.</p></div>${monthNav(state)}</div>
  ${summaryCards(s)}
  <div class="cat-grid">
    ${CATEGORIES.map((c) => {
      const spent = s.byCat[c.id] || 0;
      const count = state.txs.filter((t) => t.month === state.month && t.kind === 'expense' && t.category === c.id).length;
      const left = c.budget - spent;
      return `<section class="card cat-card"><div class="cat-card-head"><span class="dot" style="background:${c.color}"></span><h2>${c.label}</h2></div>
      <div class="cat-big"><b>${fmtMoney(spent)}</b> <span>of ${fmtMoney0(c.budget)}</span></div>
      ${budgetBar(spent, c.budget)}
      <p class="${left >= 0 ? 'under' : 'over'}">${left >= 0 ? `${fmtMoney(left)} left in the budget` : `Over budget by ${fmtMoney(-left)}`}</p>
      <p class="muted">${count} transaction${count === 1 ? '' : 's'} this month · ${Math.round((spent / Math.max(1, s.expenses)) * 100)}% of all spending</p>
      <p><a class="link" href="#/expenses" data-action="filter-cat" data-cat="${c.id}">See these transactions →</a></p>
    </section>`;
    }).join('')}
  </div>
  <p class="muted">Budgets are set in the <a class="link" href="#/planner">planner</a>. Changing a budget there changes these bars at once.</p>`;
}

// --- Goals ----------------------------------------------------------------------

export function renderGoals(state) {
  const g = goalsSummary(state.goals);
  return `
  <div class="page-head"><div><h1>Savings goals</h1><p class="lede">What the household is saving for — and how close each goal is.</p></div></div>
  <section class="stats" aria-label="Goals summary">
    <div class="card stat"><div class="stat-label">Saved so far</div><div class="stat-value">${fmtMoney(g.totalSaved)}</div><div class="stat-sub">of ${fmtMoney0(g.totalTarget)} across ${g.goals.length} goals</div></div>
    <div class="card stat"><div class="stat-label">Monthly plan</div><div class="stat-value">${fmtMoney(g.totalMonthly)}</div><div class="stat-sub">moved into goals every month</div></div>
    <div class="card stat"><div class="stat-label">Overall funded</div><div class="stat-value">${g.pct}%</div><div class="stat-sub">${fmtMoney0(g.totalTarget - g.totalSaved)} still to save</div></div>
  </section>
  <div class="goal-grid">
    ${g.goals.map((goal) => `<section class="card goal-card">
      <div class="goal-head"><span class="dot" style="background:${goal.color}"></span><h2>${goal.name}</h2></div>
      <p class="muted">${goal.detail}</p>
      <div class="goal-big"><b>${fmtMoney(goal.saved)}</b> <span>of ${fmtMoney0(goal.target)}</span></div>
      ${goalBar(goal.pct, goal.color)}
      <p class="${goal.pct >= 100 ? 'under' : ''}">${goal.pct}% funded · ${fmtMoney(goal.left)} to go · about ${goal.monthsLeft} month${goal.monthsLeft === 1 ? '' : 's'} at ${fmtMoney0(goal.monthly)}/mo</p>
      <form data-form="contribute" data-goal="${goal.id}" class="contribute">
        <label>Add to this goal ($) <input type="number" name="amount" min="0.01" step="0.01" placeholder="50.00" required></label>
        <button type="submit">Add contribution</button>
      </form>
    </section>`).join('')}
  </div>
  <section class="card"><h2>Start a new goal</h2>
    <form data-form="goal" class="form-grid">
      <label>Goal name <input type="text" name="name" placeholder="e.g. New roof" required maxlength="60"></label>
      <label>What is it for? <input type="text" name="detail" placeholder="e.g. Replace the roof in 2029" maxlength="100"></label>
      <label>Target ($) <input type="number" name="target" min="1" step="1" placeholder="5000" required></label>
      <label>Already saved ($) <input type="number" name="saved" min="0" step="0.01" placeholder="0"></label>
      <label>Monthly contribution ($) <input type="number" name="monthly" min="0" step="1" placeholder="100"></label>
      <button type="submit">Create goal</button>
    </form>
    <p class="muted">A new goal joins the list above and the dashboard's savings summary right away.</p>
  </section>`;
}

// --- Planner --------------------------------------------------------------------

export function renderPlanner(state) {
  const p = state.plan;
  const check = planCheck(p.income, p);
  const rule = fiftyThirtyTwenty(state.txs, state.month);
  const ruleBar = (label, pct, target, color) => `<div class="rule-row"><span>${label}</span><div class="bar"><div class="bar-fill" style="width:${Math.min(100, pct)}%;background:${color}"></div></div><span><b>${pct}%</b> <span class="muted">/ target ${target}%</span></span></div>`;
  return `
  <div class="page-head"><div><h1>Budget planner</h1><p class="lede">Set next month's budget line by line, and check it against the 50/30/20 rule before the month starts.</p></div></div>
  <div class="grid-2">
    <section class="card"><h2>Your plan for next month</h2>
      <form data-form="plan" class="plan-form">
        <label class="plan-income">Monthly take-home pay ($) <input type="number" name="income" min="0" step="1" value="${p.income}"></label>
        ${CATEGORIES.map((c) => `<label class="plan-row"><span><span class="dot" style="background:${c.color}"></span>${c.label}</span><input type="number" name="cat-${c.id}" min="0" step="1" value="${p[c.id]}"></label>`).join('')}
        <label class="plan-row"><span><span class="dot" style="background:#16a34a"></span>Into savings</span><input type="number" name="savings" min="0" step="1" value="${p.savings}"></label>
        <div class="plan-total ${check.over ? 'tone-bad' : 'tone-good'}"><span>Planned spending + savings</span><b>${fmtMoney(check.totalPlanned + check.savings)}</b></div>
        <div class="plan-total ${check.over ? 'tone-bad' : 'tone-good'}"><span>${check.over ? 'Over income by' : 'Left unallocated'}</span><b>${fmtMoney(Math.abs(check.remaining))}</b></div>
        ${check.over ? '<p class="over">This plan spends more than the household earns. Lower a category or the savings line until the remainder is zero or positive.</p>' : '<p class="under">This plan fits inside the household income, with room to spare.</p>'}
        <div class="form-actions"><button type="submit">Save this plan</button><button type="button" data-action="reset-plan">Reset to this month</button></div>
      </form>
    </section>
    <section class="card"><h2>The 50/30/20 check — ${monthLabel(state.month)}</h2>
      <p class="muted">Needs are housing, groceries, transport, utilities, health and kids. Wants are dining, entertainment, subscriptions, shopping and personal. Savings is the monthly savings plan.</p>
      ${ruleBar('Needs', rule.needsPct, 50, '#2563eb')}
      ${ruleBar('Wants', rule.wantsPct, 30, '#db2777')}
      ${ruleBar('Savings', rule.savingsPct, 20, '#16a34a')}
      <p>Needs ${fmtMoney(rule.needs)} (${rule.needsPct}%), wants ${fmtMoney(rule.wants)} (${rule.wantsPct}%), savings ${fmtMoney(rule.savings)} (${rule.savingsPct}%).</p>
      ${rule.unallocated > 0 ? `<p class="under"><b>${fmtMoney(rule.unallocated)} a month is still unallocated</b> — moving even half of it into the emergency fund would finish that goal in about ${Math.max(1, Math.round(goalProgress(GOALS[0]).left / (GOALS[0].monthly + rule.unallocated / 2)))} months instead of ${goalProgress(GOALS[0]).monthsLeft}.</p>` : ''}
      <h2 class="subhead">What the plan says</h2>
      <ul class="tips">
        <li><b>Housing is the anchor:</b> at ${fmtMoney0(CATEGORIES[0].budget)} it takes ${Math.round((CATEGORIES[0].budget / rule.income) * 100)}% of take-home pay — under the 30% line lenders watch.</li>
        <li><b>Dining and shopping ran over in November</b> (holiday season). Capping dining at ${fmtMoney0(CATEGORIES[4].budget)} and shopping at ${fmtMoney0(CATEGORIES[9].budget)} frees ${fmtMoney(36 + 45)} a month.</li>
        <li><b>Groceries are the lever:</b> meal-planning the week saves roughly ${fmtMoney0(40)} a month without changing what the family eats.</li>
      </ul>
    </section>
  </div>`;
}

// --- Reports ---------------------------------------------------------------------

export function renderReports(state) {
  const s = monthSummary(state.txs, state.month);
  const history = monthlyHistory(state.txs);
  const rows = history.map((h) => ({ label: monthShort(h.month), income: h.income, expenses: h.expenses }));
  const top = topCategories(state.txs, state.month, 5);
  const savingsRate = s.income > 0 ? Math.round(((s.savings + Math.max(0, s.remaining)) / s.income) * 100) : 0;
  const avgSpend = Math.round(history.reduce((a, h) => a + h.expenses, 0) / history.length);
  const insights = [];
  if (s.over.length > 0) insights.push(`<b>${s.over.map((o) => o.label).join(' and ')}</b> ran over budget in ${monthLabel(state.month)} — ${s.over.map((o) => `${o.label} by ${fmtMoney(o.overBy)}`).join(', ')}.`);
  insights.push(`<b>${top[0].label}</b> is the biggest cost at ${fmtMoney(top[0].spent)} (${Math.round((top[0].spent / s.expenses) * 100)}% of spending).`);
  insights.push(`Average monthly spending over the last 6 months is ${fmtMoney(avgSpend)}; ${monthLabel(state.month)} came in ${s.expenses > avgSpend ? `${fmtMoney(s.expenses - avgSpend)} above` : `${fmtMoney(avgSpend - s.expenses)} below`} that average.`);
  insights.push(`The household saved ${fmtMoney(s.savings)} and kept a ${savingsRate}% savings rate (savings plus what was left over) in ${monthLabel(state.month)}.`);
  return `
  <div class="page-head"><div><h1>Monthly reports</h1><p class="lede">Six months of the household's money, side by side — and what it means.</p></div>${monthNav(state)}</div>
  ${summaryCards(s)}
  <div class="grid-2">
    <section class="card"><h2>Income vs spending — Jun to Nov 2026</h2>${incomeExpenseBars(rows, 640, 260)}
      <p class="legend-line"><span class="dot" style="background:#16a34a"></span>Income <span class="dot" style="background:#2563eb"></span>Spending</p>
      <table class="txns history"><thead><tr><th>Month</th><th class="num">Income</th><th class="num">Spent</th><th class="num">Saved</th><th class="num">Left over</th></tr></thead><tbody>
      ${history.map((h) => `<tr><td>${monthLabel(h.month)}</td><td class="num amt-in">${fmtMoney(h.income)}</td><td class="num">${fmtMoney(h.expenses)}</td><td class="num">${fmtMoney(h.savings)}</td><td class="num ${h.remaining < 0 ? 'amt-out' : ''}">${fmtMoney(h.remaining)}</td></tr>`).join('')}
      </tbody></table>
    </section>
    <section class="card"><h2>Top costs in ${monthLabel(state.month)}</h2>
      ${top.map((c, i) => `<div class="cat-row"><div class="cat-row-head"><span>${i + 1}. <span class="dot" style="background:${c.color}"></span>${c.label}</span><span><b>${fmtMoney(c.spent)}</b></span></div>${budgetBar(c.spent, Math.max(c.spent, c.budget))}</div>`).join('')}
      <h2 class="subhead">What this month says</h2>
      <ul class="tips">${insights.map((x) => `<li>${x}</li>`).join('')}</ul>
      <p><button data-action="print">Print this report</button> <span class="muted">Prints a clean one-page summary of ${monthLabel(state.month)}.</span></p>
    </section>
  </div>`;
}
