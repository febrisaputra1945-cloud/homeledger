
# HomeLedger

**A simple, transparent household budget dashboard.**

HomeLedger is a household finance management website built for the make.fun **Best Household Budget Site** bounty.

It follows the fictional Hartono household — Maya and Daniel, with Sofia (9) and Leo (6) — across six months of household finances, from June to November 2026.

The application brings income, expenses, category budgets, savings goals, and monthly planning together in one place.

## make.fun Bounty

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/febrisaputra1945-cloud/homeledger/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/febrisaputra1945-cloud/homeledger/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

**Competition:** [Make the Best Household Budget Site](https://make.fun/bounty/best-household-budget-site-20261126-1457)

---

## Overview

Managing a household budget should not require complicated spreadsheets or multiple disconnected tools.

HomeLedger provides a unified view of household finances, helping users understand where their money goes, track financial goals, and plan the next month with greater clarity.

The application uses one consistent transaction dataset so that income, expenses, category totals, and reports remain synchronized.

## Features

### Dashboard
- Monthly income, spending, savings, and remaining balance.
- Spending breakdown by category.
- Largest categories compared with their budgets.
- Recent transactions.
- Savings-goal progress.
- Upcoming bills.

### Income Management
- View salary and freelance income.
- Compare income and spending over six months.
- Add income entries.
- Automatically update financial totals.

### Expense Management
- Browse monthly purchases and expenses.
- Filter transactions by category.
- Search transaction records.
- Add, edit, and delete transactions.
- Instantly synchronize dashboard, category, and report data.

### Category Budgets
- Compare each category's budget with actual spending.
- See remaining budget or overspending.
- Identify categories that need attention.

### Savings Goals
- Create and manage savings goals.
- Track contributions and progress.
- Monitor estimated time to completion.
- Set starting amounts for new goals.

### Monthly Budget Planner
- Plan next month's budget category by category.
- See remaining allocations update live.
- Apply the 50/30/20 budgeting rule.
- Save a monthly budget plan.

### Financial Reports
- Review six months of household finances.
- Compare income, expenses, and savings.
- Explore spending charts and top expense categories.
- Read plain-language financial insights.
- Print a clean, one-page summary.

---

## Household Dataset

The demonstration follows one fictional household from June through November 2026.

| Data | Included |
|---|---|
| Household | Maya and Daniel Hartono |
| Children | Sofia (9) and Leo (6) |
| Financial period | June–November 2026 |
| Transactions | Income and household expenses |
| Budget categories | Category-based allocations |
| Savings goals | 5 goals |
| Budget planning | 50/30/20 rule |

All financial views use the same underlying transaction dataset to maintain consistent calculations.

## Getting Started

### Requirements

- Node.js
- A terminal or command prompt
- A modern web browser

### Run locally

Clone the repository:

```bash
git clone https://github.com/febrisaputra1945-cloud/homeledger.git
cd homeledger
```

Start the local server:

```bash
node serve.ts
```

Open the application:

```text
http://localhost:8080
```

No build step or external library installation is required for the static application.

## Testing

Run the automated test suite:

```bash
node --test tests/*.test.js
```

The tests cover:

- Budget arithmetic.
- Dataset internal consistency.
- Offline behavior and absence of network references.
- Screenshot dimensions and format.
- Deterministic behavior of the hand-in program across repeated runs.

## Technical Architecture

HomeLedger uses plain static files without a build step, external libraries, or network requests.

| File | Responsibility |
|---|---|
| `data.js` | Household transaction data and financial figures |
| `budget.js` | Budget calculations and financial arithmetic |
| `charts.js` | SVG chart generation |
| `views.js` | Page rendering and route views |
| `main.js` | Application routing and user interactions |
| `main.ts` | Hand-in program and output generation |

The application is designed around a single source of financial data. Totals are computed from the same transaction list to keep different pages consistent.

## Design Principles

- **Clarity:** Financial information should be easy to understand.
- **Consistency:** Every page uses the same underlying financial data.
- **Simplicity:** No unnecessary build process or external dependencies.
- **Offline-first:** The application does not rely on network requests.
- **Practicality:** Budget planning and financial tracking should work together.

## Project Structure

```text
homeledger/
├── app/
├── screenshots/
├── tests/
├── data.js
├── budget.js
├── charts.js
├── views.js
├── main.js
├── main.ts
├── serve.ts
└── README.md
```

## License

This project is released under the MIT License.

---

**Built for the make.fun Best Household Budget Site competition.**

[Visit the make.fun bounty](https://make.fun/bounty/best-household-budget-site-20261126-1457)
