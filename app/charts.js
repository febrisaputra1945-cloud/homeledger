// HomeLedger charts: small SVG builders, no library. Each takes plain
// numbers and returns an SVG string, so the views stay declarative and
// the charts are unit-testable in Node (they are pure string builders).

import { clampPct } from './budget.js';

// A donut of spending by category. `items` is [{ label, value, color }];
// slices under 1.5% are folded into "Other" so the ring stays readable.
export function donutChart(items, size = 220, thickness = 34) {
  const total = items.reduce((s, i) => s + i.value, 0);
  if (total <= 0) return `<svg viewBox="0 0 ${size} ${size}" role="img" aria-label="No spending yet"><circle cx="${size / 2}" cy="${size / 2}" r="${size / 2 - thickness}" fill="none" stroke="#e5e7eb" stroke-width="${thickness}"/></svg>`;
  const shown = items.filter((i) => i.value / total >= 0.015);
  const other = items.filter((i) => i.value / total < 0.015).reduce((s, i) => s + i.value, 0);
  if (other > 0) shown.push({ label: 'Other', value: other, color: '#9ca3af' });
  const cx = size / 2;
  const cy = size / 2;
  const r = (size - thickness) / 2;
  const circ = 2 * Math.PI * r;
  let offset = 0;
  const arcs = shown.map((it) => {
    const frac = it.value / total;
    const len = Math.max(0, frac * circ - 2);
    const s = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${it.color}" stroke-width="${thickness}" stroke-dasharray="${len.toFixed(1)} ${circ.toFixed(1)}" stroke-dashoffset="${(-offset).toFixed(1)}" transform="rotate(-90 ${cx} ${cy})"><title>${it.label}: ${(frac * 100).toFixed(1)}%</title></circle>`;
    offset += frac * circ;
    return s;
  }).join('');
  return `<svg viewBox="0 0 ${size} ${size}" role="img" aria-label="Spending by category">${arcs}<text x="${cx}" y="${cy - 4}" text-anchor="middle" class="donut-total">$${Math.round(total).toLocaleString('en-US')}</text><text x="${cx}" y="${cy + 18}" text-anchor="middle" class="donut-label">spent</text></svg>`;
}

// A grouped vertical bar chart: one group per month, income vs expenses.
// `rows` is [{ label, income, expenses }]. Pure SVG, no axis library.
export function incomeExpenseBars(rows, width = 640, height = 260) {
  const padL = 52;
  const padB = 28;
  const padT = 14;
  const max = Math.max(1, ...rows.flatMap((r) => [r.income, r.expenses]));
  const innerW = width - padL - 12;
  const innerH = height - padT - padB;
  const groupW = innerW / rows.length;
  const barW = Math.min(26, (groupW - 18) / 2);
  const y = (v) => padT + innerH - (v / max) * innerH;
  const grid = [0, 0.5, 1].map((f) => {
    const gy = padT + innerH - f * innerH;
    const val = Math.round(max * f);
    return `<line x1="${padL}" y1="${gy}" x2="${width - 12}" y2="${gy}" class="grid"/><text x="${padL - 8}" y="${gy + 4}" text-anchor="end" class="axis">$${val.toLocaleString('en-US')}</text>`;
  }).join('');
  const bars = rows.map((r, i) => {
    const gx = padL + i * groupW + (groupW - barW * 2 - 6) / 2;
    const ih = (r.income / max) * innerH;
    const eh = (r.expenses / max) * innerH;
    return `<rect x="${gx}" y="${y(r.income)}" width="${barW}" height="${ih}" rx="3" fill="#16a34a"><title>${r.label} income $${r.income.toLocaleString('en-US')}</title></rect>` +
      `<rect x="${gx + barW + 6}" y="${y(r.expenses)}" width="${barW}" height="${eh}" rx="3" fill="#2563eb"><title>${r.label} spending $${r.expenses.toLocaleString('en-US')}</title></rect>` +
      `<text x="${gx + barW + 3}" y="${height - 8}" text-anchor="middle" class="axis">${r.label}</text>`;
  }).join('');
  return `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Income versus spending by month">${grid}${bars}</svg>`;
}

// A horizontal budget bar: spent vs budget, with an over-budget marker.
export function budgetBar(spent, budget) {
  const pct = budget > 0 ? (spent / budget) * 100 : 0;
  const fill = Math.min(100, pct);
  const over = pct > 100;
  const cls = over ? 'bar-over' : pct > 85 ? 'bar-warn' : 'bar-ok';
  return `<div class="bar" role="img" aria-label="${pct.toFixed(0)}% of budget"><div class="bar-fill ${cls}" style="width:${fill.toFixed(1)}%"></div>${over ? `<div class="bar-overmark" style="left:100%"></div>` : ''}</div>`;
}

// A savings-goal progress bar (0–100%).
export function goalBar(pct, color) {
  return `<div class="bar" role="img" aria-label="${pct}% funded"><div class="bar-fill" style="width:${clampPct(pct)}%;background:${color}"></div></div>`;
}
