// HomeLedger data: the Hartono household's budget (November 2026 is the
// current month). One source of truth: every total the site shows is
// computed from these transactions, so the dashboard, categories, reports
// and planner can never disagree with each other.
//
// The household: Maya (elementary-school teacher) and Daniel (software
// engineer), with Sofia (9) and Leo (6). Take-home pay is about $7,240 a
// month; the budget below keeps housing near $2,000, groceries near $750
// and $1,200 a month moving into savings goals.
//
// Amounts are plain numbers (USD). Dates are [day, merchant, category,
// amount] so a month's variable spending stays readable in one line each.

export const HOUSEHOLD = {
  name: 'The Hartono Family',
  members: ['Maya Hartono', 'Daniel Hartono', 'Sofia Hartono (9)', 'Leo Hartono (6)'],
  home: 'Maplewood, NJ',
  currency: 'USD',
};

export const CATEGORIES = [
  { id: 'housing', label: 'Housing', budget: 2000, color: '#2563eb' },
  { id: 'groceries', label: 'Groceries', budget: 750, color: '#16a34a' },
  { id: 'transport', label: 'Transport', budget: 420, color: '#0891b2' },
  { id: 'utilities', label: 'Utilities', budget: 350, color: '#ca8a04' },
  { id: 'dining', label: 'Dining Out', budget: 250, color: '#db2777' },
  { id: 'entertainment', label: 'Entertainment', budget: 160, color: '#7c3aed' },
  { id: 'health', label: 'Health', budget: 200, color: '#dc2626' },
  { id: 'kids', label: 'Kids & School', budget: 350, color: '#ea580c' },
  { id: 'subscriptions', label: 'Subscriptions', budget: 75, color: '#4f46e5' },
  { id: 'shopping', label: 'Shopping', budget: 220, color: '#0d9488' },
  { id: 'personal', label: 'Personal', budget: 130, color: '#64748b' },
];

export const categoryById = (id) => CATEGORIES.find((c) => c.id === id) || null;

// Monthly take-home pay. Salaries land on fixed days; Daniel's weekend
// freelance work varies a little month to month.
export const SALARIES = [
  { label: 'Maya — Teacher salary', amount: 3150, day: 1 },
  { label: 'Daniel — Software engineer salary', amount: 3890, day: 15 },
];
export const FREELANCE_BY_MONTH = {
  '2026-06': 180, '2026-07': 240, '2026-08': 150,
  '2026-09': 260, '2026-10': 220, '2026-11': 200,
};

// Fixed bills that repeat every month on the same day.
export const RECURRING = [
  { day: 3, merchant: 'Maplewood Mortgage Co.', category: 'housing', amount: 1850 },
  { day: 5, merchant: 'SafeHome Insurance', category: 'housing', amount: 145 },
  { day: 4, merchant: 'FitLife Gym', category: 'health', amount: 45 },
  { day: 6, merchant: 'Netflix', category: 'subscriptions', amount: 15 },
  { day: 7, merchant: 'Piano Lessons — Sofia', category: 'kids', amount: 120 },
  { day: 8, merchant: 'BrightNet Internet', category: 'utilities', amount: 79 },
  { day: 9, merchant: 'Spotify Family', category: 'subscriptions', amount: 12 },
  { day: 10, merchant: 'SafeDrive Auto Insurance', category: 'transport', amount: 132 },
  { day: 11, merchant: 'CloudDrive Storage', category: 'subscriptions', amount: 3 },
  { day: 12, merchant: 'MetroMobile (2 lines)', category: 'utilities', amount: 95 },
  { day: 13, merchant: 'Disney+', category: 'subscriptions', amount: 10 },
  { day: 14, merchant: 'Daily News Digital', category: 'subscriptions', amount: 8 },
  { day: 18, merchant: 'City Power & Light', category: 'utilities', amount: 118 },
];

// Variable spending, one line per purchase: [day, merchant, category, amount].
// November is the fullest month (the dashboard's current month); the earlier
// months carry the same shape so month navigation and the 6-month trend are
// real.
export const VARIABLE = {
  '2026-11': [
    [2, 'GreenMart Supermarket', 'groceries', 128.40],
    [2, 'Shell Fuel', 'transport', 52.00],
    [3, 'Downtown Parking', 'transport', 24.00],
    [5, "Luigi's Pizzeria", 'dining', 42.50],
    [6, 'Cinema Tickets — Family Movie', 'entertainment', 16.00],
    [7, 'Target — Winter Clothes', 'shopping', 89.99],
    [8, 'Corner Bakery', 'groceries', 24.50],
    [9, 'GreenMart Supermarket', 'groceries', 96.75],
    [9, 'Haircut — Maya', 'personal', 32.00],
    [10, 'Pharmacy — Vitamins', 'health', 28.00],
    [11, 'School Supplies — Sofia & Leo', 'kids', 45.00],
    [12, 'Sushi House', 'dining', 68.20],
    [13, 'Asian Grocery', 'groceries', 58.90],
    [13, 'Magazine — Home & Garden', 'subscriptions', 8.00],
    [14, 'Shell Fuel', 'transport', 48.50],
    [14, 'Bookstore — Kids Books', 'entertainment', 24.99],
    [15, 'Amazon — Household', 'shopping', 45.50],
    [15, 'City Water Bill', 'utilities', 42.00],
    [16, 'FreshFields Market', 'groceries', 142.20],
    [16, 'Salon — Daniel', 'personal', 25.00],
    [17, 'City Metro Card', 'transport', 28.00],
    [18, 'Dental Checkup — Leo', 'health', 65.00],
    [19, 'Burger Joint', 'dining', 35.00],
    [20, 'GreenMart Supermarket', 'groceries', 18.20],
    [20, 'Soccer Club Fee — Leo', 'kids', 60.00],
    [21, 'Chevron Fuel', 'transport', 55.20],
    [21, 'Concert Tickets — Jazz Night', 'entertainment', 45.00],
    [22, 'Thai Orchid', 'dining', 54.80],
    [23, 'GreenMart Supermarket', 'groceries', 87.60],
    [23, 'Drugstore — Personal Care', 'personal', 18.75],
    [24, 'Pharmacy — Prescription', 'health', 22.50],
    [24, 'Shoe Store — Sofia', 'shopping', 72.00],
    [25, 'Toll Road', 'transport', 18.50],
    [26, 'Coffee & Bagels', 'dining', 28.40],
    [27, 'Costco Wholesale', 'groceries', 156.30],
    [27, "Kids' Books — Leo", 'kids', 38.00],
    [28, 'Board Game Cafe', 'entertainment', 12.50],
    [28, 'Black Friday — Headphones', 'shopping', 58.00],
    [29, 'Olive Garden', 'dining', 57.10],
    [30, 'Car Wash', 'transport', 15.00],
  ],
  '2026-10': [
    [1, 'GreenMart Supermarket', 'groceries', 118.20],
    [2, 'Shell Fuel', 'transport', 49.00],
    [3, 'Pumpkin Patch — Family Day', 'entertainment', 38.00],
    [4, "Luigi's Pizzeria", 'dining', 39.80],
    [6, 'GreenMart Supermarket', 'groceries', 88.40],
    [7, 'Target — Fall Clothes', 'shopping', 76.50],
    [8, 'Pharmacy — Flu Shots', 'health', 42.00],
    [10, 'School Supplies', 'kids', 32.00],
    [11, 'Sushi House', 'dining', 61.40],
    [13, 'GreenMart Supermarket', 'groceries', 104.60],
    [14, 'Chevron Fuel', 'transport', 51.30],
    [15, 'City Water Bill', 'utilities', 39.00],
    [16, 'Amazon — Household', 'shopping', 38.20],
    [17, 'Coffee & Bagels', 'dining', 24.60],
    [19, 'FreshFields Market', 'groceries', 126.80],
    [20, 'Soccer Club Fee — Leo', 'kids', 60.00],
    [21, 'Cinema Tickets', 'entertainment', 18.00],
    [22, 'Burger Joint', 'dining', 33.50],
    [23, 'GreenMart Supermarket', 'groceries', 92.10],
    [24, 'Haircut — Daniel', 'personal', 28.00],
    [25, 'Shell Fuel', 'transport', 46.80],
    [26, 'Pharmacy — Prescription', 'health', 19.50],
    [27, 'Costco Wholesale', 'groceries', 141.70],
    [28, 'Bookstore', 'entertainment', 21.40],
    [29, 'Thai Orchid', 'dining', 48.90],
    [30, 'Car Wash', 'transport', 15.00],
    [31, 'Halloween Costumes', 'kids', 54.00],
  ],
  '2026-09': [
    [1, 'GreenMart Supermarket', 'groceries', 122.50],
    [2, 'Shell Fuel', 'transport', 53.00],
    [3, 'Back-to-School Supplies', 'kids', 86.40],
    [4, 'School Shoes — Sofia & Leo', 'kids', 94.00],
    [5, "Luigi's Pizzeria", 'dining', 44.20],
    [6, 'FreshFields Market', 'groceries', 118.90],
    [8, 'Target — School Clothes', 'shopping', 112.30],
    [9, 'Pharmacy — Vitamins', 'health', 31.00],
    [11, 'Sushi House', 'dining', 66.80],
    [12, 'GreenMart Supermarket', 'groceries', 97.30],
    [13, 'Chevron Fuel', 'transport', 50.40],
    [14, 'Amazon — Household', 'shopping', 41.60],
    [15, 'City Water Bill', 'utilities', 44.00],
    [16, 'Coffee & Bagels', 'dining', 26.90],
    [18, 'GreenMart Supermarket', 'groceries', 108.40],
    [19, 'Soccer Club Fee — Leo', 'kids', 60.00],
    [20, 'Cinema Tickets', 'entertainment', 22.00],
    [21, 'Burger Joint', 'dining', 36.70],
    [22, 'Haircut — Maya', 'personal', 34.00],
    [24, 'Shell Fuel', 'transport', 47.60],
    [25, 'FreshFields Market', 'groceries', 131.20],
    [26, 'Pharmacy — Prescription', 'health', 24.00],
    [27, 'Bookstore — School Books', 'kids', 48.50],
    [28, 'Thai Orchid', 'dining', 52.30],
    [29, 'Costco Wholesale', 'groceries', 149.80],
    [30, 'Car Wash', 'transport', 15.00],
  ],
  '2026-08': [
    [1, 'GreenMart Supermarket', 'groceries', 110.40],
    [2, 'Shell Fuel', 'transport', 48.00],
    [3, 'Summer Camp — Leo (final week)', 'kids', 120.00],
    [5, "Luigi's Pizzeria", 'dining', 41.60],
    [6, 'FreshFields Market', 'groceries', 102.30],
    [8, 'Target — Summer Clothes', 'shopping', 68.40],
    [9, 'Pharmacy — Sunscreen & Care', 'health', 26.50],
    [11, 'Sushi House', 'dining', 59.90],
    [12, 'GreenMart Supermarket', 'groceries', 94.80],
    [13, 'Chevron Fuel', 'transport', 52.10],
    [15, 'City Water Bill', 'utilities', 46.00],
    [16, 'Amazon — Household', 'shopping', 36.70],
    [17, 'Coffee & Bagels', 'dining', 23.40],
    [19, 'FreshFields Market', 'groceries', 115.60],
    [20, 'Cinema Tickets — Summer Movie', 'entertainment', 24.00],
    [21, 'Burger Joint', 'dining', 34.80],
    [22, 'Haircut — Daniel', 'personal', 28.00],
    [24, 'Shell Fuel', 'transport', 49.50],
    [25, 'GreenMart Supermarket', 'groceries', 99.20],
    [26, 'Pharmacy — Prescription', 'health', 21.00],
    [27, 'Bookstore', 'entertainment', 19.90],
    [28, 'Thai Orchid', 'dining', 47.60],
    [29, 'Costco Wholesale', 'groceries', 138.90],
    [30, 'Car Wash', 'transport', 15.00],
  ],
  '2026-07': [
    [1, 'GreenMart Supermarket', 'groceries', 124.60],
    [2, 'Shell Fuel', 'transport', 54.00],
    [3, 'Beach Trip — Gas & Snacks', 'transport', 68.00],
    [4, 'Beachside Restaurant', 'dining', 82.40],
    [5, 'Ice Cream Parlor', 'dining', 18.50],
    [6, 'FreshFields Market', 'groceries', 108.20],
    [8, 'Target — Beach Gear', 'shopping', 84.30],
    [9, 'Pharmacy — Travel Kit', 'health', 33.00],
    [11, 'Sushi House', 'dining', 64.20],
    [12, 'GreenMart Supermarket', 'groceries', 101.50],
    [13, 'Chevron Fuel', 'transport', 55.80],
    [14, 'Amazon — Household', 'shopping', 44.10],
    [15, 'City Water Bill', 'utilities', 48.00],
    [16, 'Coffee & Bagels', 'dining', 27.30],
    [18, 'FreshFields Market', 'groceries', 119.40],
    [19, 'Mini Golf — Family Day', 'entertainment', 32.00],
    [20, 'Cinema Tickets', 'entertainment', 26.00],
    [21, 'Burger Joint', 'dining', 38.90],
    [22, 'Haircut — Maya', 'personal', 34.00],
    [24, 'Shell Fuel', 'transport', 51.20],
    [25, 'GreenMart Supermarket', 'groceries', 96.80],
    [26, 'Pharmacy — Prescription', 'health', 22.00],
    [27, 'Bookstore', 'entertainment', 23.50],
    [28, 'Thai Orchid', 'dining', 56.70],
    [29, 'Costco Wholesale', 'groceries', 152.40],
    [30, 'Car Wash', 'transport', 15.00],
  ],
  '2026-06': [
    [1, 'GreenMart Supermarket', 'groceries', 112.30],
    [2, 'Shell Fuel', 'transport', 47.00],
    [3, 'Summer Camp — Sofia (deposit)', 'kids', 150.00],
    [5, "Luigi's Pizzeria", 'dining', 38.90],
    [6, 'FreshFields Market', 'groceries', 98.60],
    [8, 'Target — Summer Clothes', 'shopping', 62.80],
    [9, 'Pharmacy — Allergy Meds', 'health', 29.00],
    [11, 'Sushi House', 'dining', 58.40],
    [12, 'GreenMart Supermarket', 'groceries', 91.20],
    [13, 'Chevron Fuel', 'transport', 49.60],
    [15, 'City Water Bill', 'utilities', 41.00],
    [16, 'Amazon — Household', 'shopping', 33.90],
    [17, 'Coffee & Bagels', 'dining', 22.80],
    [19, 'FreshFields Market', 'groceries', 104.70],
    [20, 'Cinema Tickets', 'entertainment', 20.00],
    [21, 'Burger Joint', 'dining', 31.50],
    [22, 'Haircut — Daniel', 'personal', 28.00],
    [24, 'Shell Fuel', 'transport', 46.20],
    [25, 'GreenMart Supermarket', 'groceries', 89.40],
    [26, 'Pharmacy — Prescription', 'health', 20.50],
    [27, 'Bookstore', 'entertainment', 18.60],
    [28, 'Thai Orchid', 'dining', 45.90],
    [29, 'Costco Wholesale', 'groceries', 135.20],
    [30, 'Car Wash', 'transport', 15.00],
  ],
};

// Savings goals: what the household is saving for, and how far along it is.
// The "monthly" figure is what the household moves into each goal every
// month; the five add up to the $1,200 monthly savings plan below.
export const GOALS = [
  { id: 'emergency', name: 'Emergency Fund', detail: '6 months of essential expenses', target: 12000, saved: 8450, monthly: 400, color: '#16a34a' },
  { id: 'vacation', name: 'Family Vacation — Bali', detail: 'Flights + 10 nights for four', target: 3500, saved: 2150, monthly: 200, color: '#0891b2' },
  { id: 'car', name: 'New Car Fund', detail: 'Replace the 2016 sedan in 2028', target: 9000, saved: 3200, monthly: 250, color: '#7c3aed' },
  { id: 'education', name: "Kids' Education", detail: 'College fund for Sofia & Leo', target: 25000, saved: 6800, monthly: 200, color: '#ea580c' },
  { id: 'renovation', name: 'Kitchen Renovation', detail: 'New cabinets + countertops', target: 6000, saved: 1100, monthly: 150, color: '#db2777' },
];

// The monthly savings plan: $1,200 a month split across the goals above
// ($400 + $200 + $250 + $200 + $150).
export const SAVINGS_MONTHLY = 1200;

// Bills coming due after today in the current month (dashboard "up next").
export const UPCOMING_BILLS = [
  { name: 'City Power & Light', amount: 118, dueDay: 18, category: 'utilities', autopay: true },
  { name: 'Maplewood Mortgage Co.', amount: 1850, dueDay: 3, category: 'housing', autopay: true },
  { name: 'SafeDrive Auto Insurance', amount: 132, dueDay: 10, category: 'transport', autopay: true },
  { name: 'Piano Lessons — Sofia', amount: 120, dueDay: 7, category: 'kids', autopay: false },
  { name: 'FitLife Gym', amount: 45, dueDay: 4, category: 'health', autopay: true },
];

export const MONTH_KEYS = ['2026-06', '2026-07', '2026-08', '2026-09', '2026-10', '2026-11'];
export const CURRENT_MONTH = '2026-11';

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
export function monthLabel(key) {
  const [y, m] = key.split('-').map(Number);
  return `${MONTH_NAMES[m - 1]} ${y}`;
}
export function monthShort(key) {
  const [y, m] = key.split('-').map(Number);
  return `${MONTH_NAMES[m - 1].slice(0, 3)} ${String(y).slice(2)}`;
}

// Build the full transaction list: salaries + freelance income, recurring
// bills, and each month's variable spending. Every transaction gets a
// stable id so add/edit/delete can find it again.
export function buildTransactions() {
  const list = [];
  let n = 0;
  const nextId = () => `t${String(++n).padStart(4, '0')}`;
  for (const key of MONTH_KEYS) {
    const [y, m] = key.split('-').map(Number);
    const daysInMonth = new Date(y, m, 0).getDate();
    for (const s of SALARIES) {
      list.push({ id: nextId(), month: key, date: `${key}-${String(s.day).padStart(2, '0')}`, merchant: s.label, category: 'income', amount: s.amount, kind: 'income' });
    }
    const freelance = FREELANCE_BY_MONTH[key] || 0;
    list.push({ id: nextId(), month: key, date: `${key}-25`, merchant: 'Freelance — Weekend Projects', category: 'income', amount: freelance, kind: 'income' });
    for (const r of RECURRING) {
      const day = Math.min(r.day, daysInMonth);
      list.push({ id: nextId(), month: key, date: `${key}-${String(day).padStart(2, '0')}`, merchant: r.merchant, category: r.category, amount: r.amount, kind: 'expense', recurring: true });
    }
    for (const [day, merchant, category, amount] of VARIABLE[key] || []) {
      list.push({ id: nextId(), month: key, date: `${key}-${String(day).padStart(2, '0')}`, merchant, category, amount, kind: 'expense' });
    }
  }
  return list;
}
