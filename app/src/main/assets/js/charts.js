'use strict';
/* Small inline-SVG charts. No libraries, no network. Colours come from CSS variables. */
const Charts = (function () {
  /* Drawn at the real card width, so chart text stays the same size as the rest of the app. */
  const width = () => Math.max(240, Math.min(window.innerWidth, 560) - 64);
  const grid = (y, W) => `<line x1="0" x2="${W}" y1="${y}" y2="${y}" stroke="var(--line)" stroke-width="1"/>`;

  /* months: [{ym, label, full, inc, exp}]. Paired bars from zero; tap a month to open it. */
  function bars(months, selected, fmtTop, hidden) {
    const W = width(), H = 176, padB = 24, padT = 24, innerH = H - padB - padT, slot = W / months.length;
    const max = Math.max(1, ...months.map((m) => Math.max(m.inc, m.exp))), bw = Math.min(16, slot / 2 - 3);
    const bar = (x, v, color) => {
      const h = v <= 0 ? 0 : Math.max(2, (v / max) * innerH), y = padT + innerH - h, r = Math.min(4, h, bw / 2);
      return h ? `<path d="M${x},${y + h}V${y + r}Q${x},${y} ${x + r},${y}H${x + bw - r}Q${x + bw},${y} ${x + bw},${y + r}V${y + h}Z" fill="${color}"/>` : '';
    };
    const cols = months.map((m, i) => {
      const cx = slot * i + slot / 2, sel = m.ym === selected;
      return `<g data-act="pickMonth" data-id="${m.ym}" class="${sel ? 'sel' : ''}" role="button" tabindex="0" aria-label="${m.full}${hidden ? '' : `: in ${Math.round(m.inc)}, out ${Math.round(m.exp)}`}">
        <rect x="${cx - slot / 2}" y="${padT - 8}" width="${slot}" height="${H - padT + 8}" fill="${sel ? 'var(--surface2)' : 'transparent'}" rx="8"/>
        ${bar(cx - bw - 1, m.inc, 'var(--in)')}${bar(cx + 1, m.exp, 'var(--out)')}
        <text x="${cx}" y="${H - 8}" text-anchor="middle">${m.label}</text></g>`;
    }).join('');
    return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="group" aria-label="Money in and out by month"><text x="${W}" y="12" text-anchor="end">${fmtTop(max)}</text>${grid(padT, W)}${cols}${grid(padT + innerH, W)}</svg>`;
  }

  /* pts: [{ym, label, full, v}]. One line; tap anywhere to read that month. */
  function line(pts, selected, fmtSide) {
    const W = width(), H = 176, padB = 24, padT = 24, innerH = H - padB - padT, side = 8;
    let lo = Math.min(...pts.map((p) => p.v)), hi = Math.max(...pts.map((p) => p.v)); if (hi - lo < 1) { hi += 1; lo -= 1; }
    const X = (i) => (pts.length === 1 ? W / 2 : side + (i * (W - side * 2)) / (pts.length - 1)), Y = (v) => padT + innerH - 12 - ((v - lo) / (hi - lo)) * (innerH - 24);
    const path = pts.map((p, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)},${Y(p.v).toFixed(1)}`).join('');
    const slot = pts.length === 1 ? W : (W - side * 2) / (pts.length - 1), s = Math.max(0, pts.findIndex((p) => p.ym === selected));
    const labels = pts.map((p, i) => `<text x="${X(i)}" y="${H - 8}" text-anchor="${i === 0 && pts.length > 1 ? 'start' : i === pts.length - 1 && pts.length > 1 ? 'end' : 'middle'}" ${i === 0 && pts.length > 1 ? 'dx="-8"' : i === pts.length - 1 && pts.length > 1 ? 'dx="8"' : ''} class="${i === s ? 'on' : ''}">${p.label}</text>`).join('');
    const hits = pts.map((p, i) => `<rect data-act="pickTrend" data-id="${p.ym}" role="button" tabindex="0" aria-label="${p.full}" x="${X(i) - slot / 2}" y="0" width="${slot}" height="${H}" fill="transparent"/>`).join('');
    return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="group" aria-label="Total balance by month"><text x="${W}" y="12" text-anchor="end">${fmtSide(hi)}</text>${grid(padT, W)}${grid(padT + innerH, W)}
      <path d="${path}L${X(pts.length - 1)},${padT + innerH}L${X(0)},${padT + innerH}Z" fill="var(--in)" opacity=".12"/><line x1="${X(s)}" x2="${X(s)}" y1="${padT}" y2="${padT + innerH}" stroke="var(--muted)" stroke-width="1"/>
      <path d="${path}" fill="none" stroke="var(--in)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${X(s)}" cy="${Y(pts[s].v)}" r="5" fill="var(--in)" stroke="var(--surface)" stroke-width="2"/>${labels}${hits}</svg>`;
  }

  /* Share strip for the top card: parts [{value,color}] */
  const strip = (parts) => `<div class="strip" aria-hidden="true">${parts.map((p) => `<i style="flex:${p.value};background:${p.color}"></i>`).join('')}</div>`;
  return { bars, line, strip };
})();
