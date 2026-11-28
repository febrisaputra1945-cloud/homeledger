# HomeLedger — Household Budget

A household budget site for the make.fun `best-household-budget-site-20261126-1457` bounty. It follows one household — Maya and Daniel Hartono, with Sofia (9) and Leo (6) — through June to November 2026: real take-home pay, every purchase, a budget per category, five savings goals, and a planner that checks the month against the 50/30/20 rule.

## Run it

```sh
node serve.ts
# http://localhost:8080
```

## What it does

- **Overview** (`#/`): the month at a glance — income, spending, savings and what is left over; a donut of spending by category; the biggest categories against their budgets; recent transactions; savings-goal progress; bills coming up.
- **Income** (`#/income`): salaries and freelance work for the month, plus income versus spending over the last six months. Add an income entry and the totals move at once.
- **Expenses** (`#/expenses`): every purchase in the month, filterable by category and searchable by merchant. Add, edit or delete a transaction — the dashboard, categories and reports update immediately.
- **Categories** (`#/categories`): each category's budget against what the month actually cost, with what is left or how far over it ran.
- **Goals** (`#/goals`): five savings goals with progress, months to go at the current pace, contributions, and a form to start a new goal.
- **Planner** (`#/planner`): set next month's budget line by line, see the remainder live, and check the month against the 50/30/20 rule. Saving the plan makes the category budgets follow it.
- **Reports** (`#/reports`): six months side by side — income, spending, savings and what was left — with a bar chart, the top costs, and plain-language insights. Prints a clean one-page summary.

## How it is built

Plain static files under `app/` — no build step, no network requests, no library. `data.js` holds the household's figures (every total is computed from the same transaction list, so the pages can never disagree), `budget.js` is the pure arithmetic, `charts.js` builds the SVG charts, `views.js` renders each route, and `main.js` wires the router and every control. `main.ts` hands the site in: it copies `app/` and `screenshots/` to the output directory and writes `dossier.json` with the kit's vendored library.

## Tests

```sh
node --test tests/*.test.js
```

The tests cover the budget arithmetic, the dataset's internal consistency, the site's offline discipline (no network references), the screenshots' size and format, and the hand-in program's double-run determinism.

## make.fun Bounty

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/febrisaputra1945-cloud/homeledger/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/febrisaputra1945-cloud/homeledger/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

Bounty: https://make.fun/bounty/best-household-budget-site-20261126-1457
