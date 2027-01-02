'use strict';
/* MoneyMate screens. Plain JS, one click handler through data-act, no network access. */
(function () {
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const S = () => MM.s;
  const base = () => S().settings.base;
  const money = (n, c, o) => MM.fmt(n, c, o);

  /* ---------- icons (24px grid, 1.75 stroke) ---------- */
  const ICONS = {
    home: '<path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>',
    list: '<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r=".9"/><circle cx="4.5" cy="12" r=".9"/><circle cx="4.5" cy="18" r=".9"/>',
    plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>',
    target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r=".9"/>',
    chart: '<path d="M5 20V10M12 20V4M19 20v-7"/>',
    gear: '<path d="M10.2 5.3L10.5 2.8L13.5 2.8L13.8 5.3L15.5 6L17.5 4.5L19.5 6.5L18 8.6L18.7 10.2L21.2 10.5L21.2 13.5L18.7 13.8L18 15.4L19.5 17.5L17.5 19.5L15.5 18L13.8 18.7L13.5 21.2L10.5 21.2L10.2 18.7L8.6 18L6.5 19.5L4.5 17.5L6 15.4L5.3 13.8L2.8 13.5L2.8 10.5L5.3 10.2L6 8.6L4.5 6.5L6.5 4.5L8.5 6z"/><circle cx="12" cy="12" r="2.8"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20a7.5 7.5 0 0 1 15 0"/>',
    rate: '<path d="M4 11a8 8 0 0 1 14-4l2 2M20 4.5V9h-4.5M20 13a8 8 0 0 1-14 4l-2-2M4 19.5V15h4.5"/><circle cx="12" cy="12" r="2"/>',
    data: '<ellipse cx="12" cy="6" rx="7" ry="2.5"/><path d="M5 6v12c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5V6M5 12c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5"/>',
    eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    eyeoff: '<path d="M3 3l18 18M10.6 5.1A9.8 9.8 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4M6.3 6.4A17 17 0 0 0 2 12s3.6 7 10 7a9.6 9.6 0 0 0 4-.9M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>', back: '<path d="M15 5l-7 7 7 7"/>', next: '<path d="M9 5l7 7-7 7"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
    swap: '<path d="M7 8h12l-3-3M17 16H5l3 3"/>', lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    download: '<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>', upload: '<path d="M12 16V5M7 9l5-5 5 5M5 20h14"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
    shield: '<path d="M12 3l8 3v6c0 4.5-3.2 7.8-8 9-4.8-1.2-8-4.5-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
    moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
    cash: '<rect x="3" y="7" width="18" height="10" rx="2"/><circle cx="12" cy="12" r="2.5"/>',
    bank: '<path d="M3 10l9-6 9 6M5 10v8M9 10v8M15 10v8M19 10v8M3 20h18"/>',
    savings: '<rect x="4" y="4" width="16" height="14" rx="2"/><circle cx="12" cy="11" r="3"/><path d="M12 8v-.5M12 14.5V14M7 18v2.5M17 18v2.5"/>',
    card: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18"/>',
    wallet: '<path d="M4 7a2 2 0 0 1 2-2h12v4M4 7v11a2 2 0 0 0 2 2h14V9H6a2 2 0 0 1-2-2zM16 14.5h2"/>',
    food: '<path d="M6 3v7a2 2 0 0 0 2 2v9M10 3v7M8 3v7M17 21V3c-2 1-3 4-3 8h3"/>',
    cart: '<path d="M3 4h2l2 11h11l2-8H6"/><circle cx="9" cy="19" r="1.2"/><circle cx="17" cy="19" r="1.2"/>',
    car: '<path d="M5 16v-5l2-5h10l2 5v5M3 16h18M7 16v2M17 16v2"/><circle cx="8" cy="13" r=".8"/><circle cx="16" cy="13" r=".8"/>',
    bag: '<path d="M6 8h12l1 12H5zM9 8V6a3 3 0 0 1 6 0v2"/>',
    receipt: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6"/>',
    heart: '<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/>',
    play: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M10 9l5 3-5 3z"/>',
    book: '<path d="M5 4h13v14H7a2 2 0 0 0-2 2zM5 4v16M9 8h5"/>',
    plane: '<path d="M3 13l18-8-6 16-3-7z"/>',
    repeat: '<path d="M17 3l3 3-3 3M20 6H8a4 4 0 0 0-4 4M7 21l-3-3 3-3M4 18h12a4 4 0 0 0 4-4"/>',
    users: '<circle cx="9" cy="8" r="3"/><path d="M3 20a6 6 0 0 1 12 0M16 5a3 3 0 0 1 0 6M18 14a6 6 0 0 1 3 6"/>',
    dots: '<circle cx="6" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="18" cy="12" r="1.2"/>',
    briefcase: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M3 13h18"/>',
    store: '<path d="M3 9l1-5h16l1 5M4 9v11h16V9M9 20v-6h6v6"/>',
    trend: '<path d="M3 17l6-6 4 4 8-8M15 7h6v6"/>',
    gift: '<rect x="3" y="9" width="18" height="11" rx="1"/><path d="M12 9v11M3 13h18M12 9c-3 0-5-1-5-3s3-2 5 3c2-5 5-5 5-3s-2 3-5 3"/>',
    fuel: '<path d="M5 20V5a1 1 0 0 1 1-1h7a1 1 0 0 1 1 1v15M4 20h11M8 8h3M14 11h2a1 1 0 0 1 1 1v4a1.5 1.5 0 0 0 3 0V9l-3-3"/>',
    grid: '<rect x="5" y="5" width="5" height="5" rx="1"/><rect x="14" y="5" width="5" height="5" rx="1"/><rect x="5" y="14" width="5" height="5" rx="1"/><rect x="14" y="14" width="5" height="5" rx="1"/>',
    phone: '<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 18h2"/>',
    shirt: '<path d="M8 4L3 7l2 4 2-1v10h10V10l2 1 2-4-5-3a4 4 0 0 1-8 0z"/>',
    scissors: '<circle cx="6" cy="7" r="2.5"/><circle cx="6" cy="17" r="2.5"/><path d="M8 8.5L20 17M8 15.5L20 7"/>',
    sofa: '<path d="M6 11V8a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v3M3 13a2 2 0 0 1 4 0v2h10v-2a2 2 0 0 1 4 0v5H3zM6 18v2M18 18v2"/>',
    gym: '<path d="M3 10v4M6 7v10M18 7v10M21 10v4M6 12h12"/>',
    charity: '<path d="M12 11S8 8.5 8 5.8a2.2 2.2 0 0 1 4-1.3 2.2 2.2 0 0 1 4 1.3C16 8.5 12 11 12 11z"/><path d="M3 15h3l3-1.5h4a1.5 1.5 0 0 1 0 3h-3M14 16l4-1.6a1.6 1.6 0 0 1 1.5 2.8L13 21l-7-1.5H3"/>',
    loan: '<circle cx="12" cy="6.5" r="3.5"/><path d="M3 15h3l3-1.5h4a1.5 1.5 0 0 1 0 3h-3M14 16l4-1.6a1.6 1.6 0 0 1 1.5 2.8L13 21l-7-1.5H3"/>',
    umbrella: '<path d="M3 12a9 9 0 0 1 18 0zM12 12v6a2 2 0 0 0 4 0"/>',
    calendar: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3v4M16 3v4M9 15l2 2 4-4"/>',
    passport: '<rect x="5" y="3" width="14" height="18" rx="2"/><circle cx="12" cy="10" r="3"/><path d="M9 17h6"/>',
    star: '<path d="M12 4l2.4 5 5.6.8-4 3.9.9 5.5-4.9-2.6-4.9 2.6.9-5.5-4-3.9 5.6-.8z"/>',
    laptop: '<rect x="5" y="5" width="14" height="10" rx="2"/><path d="M3 19h18"/>',
    undo: '<path d="M8 5L4 9l4 4M4 9h10a5 5 0 0 1 0 10H8"/>',
    percent: '<path d="M18 6L6 18"/><circle cx="8" cy="8" r="2.5"/><circle cx="16" cy="16" r="2.5"/>',
    key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l8-8M16 7l3 3"/>',
    tag: '<path d="M4 4h8l8 8-8 8-8-8z"/><circle cx="8.5" cy="8.5" r="1.2"/>',
    alert: '<path d="M12 4l9 16H3zM12 10v4M12 17v.5"/>', check: '<path d="M5 12l5 5 9-10"/>',
    erase: '<path d="M9 6h11v12H9l-6-6z"/><path d="M12 10l4 4M16 10l-4 4"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    finger: '<path d="M6 8a7 7 0 0 1 12.5 4c0 2 .1 3.6-.4 5.5"/><path d="M5.3 11.5c.2 2.5-.2 4.3-1 6"/><path d="M8.5 19.5c.8-2 1-4.3 1-7.5a2.5 2.5 0 0 1 5 0c0 3.5-.3 6-1.2 8.5"/><path d="M12 12c0 3-.1 5-.9 7.5"/>',
  };
  const ic = (n, c) => `<svg class="ic ${c || ''}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || ICONS.dots}</svg>`;
  const tile = (n) => `<span class="tile">${ic(n)}</span>`;
  const ACCT_TYPES = [['bank', 'Bank account'], ['savings', 'Savings'], ['cash', 'Cash'], ['card', 'Credit card'], ['wallet', 'Wallet app']];
  const PICK_ICONS = ['heart', 'gift', 'home', 'car', 'bag', 'cart', 'food', 'book', 'plane', 'play', 'users', 'receipt', 'briefcase', 'store', 'trend', 'shield', 'cash', 'card', 'target', 'repeat', 'fuel', 'phone', 'shirt', 'scissors', 'sofa', 'gym', 'charity', 'umbrella', 'calendar', 'passport', 'star', 'laptop', 'key', 'tag'];

  /* ---------- screen state ---------- */
  const thisMonth = () => MM.ymOf(MM.today());
  const ui = { tab: 'home', back: [], actMonth: 'all', actType: 'all', actAcc: 'all', q: '', limit: 60, planTab: 'budgets', budMonth: thisMonth(), insMode: 'month', insMonth: thisMonth(), trend: null, acc: null, person: null, card: 0 };
  let lastAccount = null, draft = null, catReturn = false, toastTimer = null, day = MM.today(), noLockUntil = 0;

  /* ---------- helpers ---------- */
  /* The year is shown only when it isn't obvious: another year in the past, or far ahead. */
  const yearFor = (d) => { const t = MM.today(); return d.slice(0, 4) === t.slice(0, 4) || (d > t && d < MM.addDays(t, 300)) ? undefined : 'numeric'; };
  const dateText = (d, o) => MM.parseD(d).toLocaleDateString('en-GB', { ...o, day: 'numeric', month: 'short', year: yearFor(d) }).replace(',', '').replace('Sept', 'Sep');
  const shortDate = (d) => dateText(d);
  const dayLabel = (d) => { const t = MM.today(); return d === t ? 'Today' : d === MM.addDays(t, -1) ? 'Yesterday' : d === MM.addDays(t, 1) ? 'Tomorrow' : dateText(d, { weekday: 'short' }); };
  const plural = (n, w, many) => `${n} ${n === 1 ? w : many || w + 's'}`;
  /* The main amount: full-size digits, smaller currency and decimals. */
  function bigMoney(n, c) {
    const t = money(n, c); if (S().settings.hide) return `<span class="num">${esc(t)}</span>`;
    const m = t.match(/^(−?)([^\d]*)([\d,]+)(\.\d+)?$/); if (!m) return `<span class="num">${esc(t)}</span>`;
    const len = m[1].length + m[3].length + (m[2].trim().length + (m[4] || '').length) / 2 + 0.5; /* very large amounts shrink to fit */
    return `<span class="num fit" style="--n:${len}">${m[1]}${m[2].trim() ? `<small class="cur">${esc(m[2].trim())}</small>` : ''}${m[3]}<small>${m[4] || ''}</small></span>`;
  }
  const curOptions = (sel, short) => Object.keys(MM.CURRENCIES).map((c) => `<option value="${c}" ${c === sel ? 'selected' : ''}>${short ? c : c + ' · ' + MM.CURRENCIES[c].name}</option>`).join('');
  const accOptions = (sel, excl) => S().accounts.filter((a) => a.id !== excl).map((a) => `<option value="${a.id}" ${a.id === sel ? 'selected' : ''}>${esc(a.name)}${S().accounts.some((x) => x !== a && x.name === a.name) ? ` (${a.currency})` : ''}</option>`).join('');
  const usedCurrencies = (extra) => { const s = new Set([base()]); S().accounts.forEach((a) => s.add(a.currency)); if (extra) s.add(extra); return [...s]; };
  const curPick = (sel) => usedCurrencies(sel).map((c) => `<option ${c === (sel || base()) ? 'selected' : ''}>${c}</option>`).join('');
  const typeName = (t) => (ACCT_TYPES.find((x) => x[0] === t) || [0, 'Account'])[1];
  const accIcon = (t) => (ACCT_TYPES.some((x) => x[0] === t) ? t : 'wallet');
  const seg = (items, sel, act, label) => `<div class="seg" role="group" aria-label="${label}">${items.map(([k, l]) => `<button type="button" data-act="${act}" data-id="${k}" aria-pressed="${sel === k}">${l}</button>`).join('')}</div>`;
  const press = (group, el) => $$('button', group).forEach((b) => b.setAttribute('aria-pressed', b === el));

  /* ---------- toast, dialog, sheet ---------- */
  function toast(msg, action) {
    const old = $('.toast'); if (old) old.remove(); clearTimeout(toastTimer);
    const el = document.createElement('div'); el.className = 'toast'; el.setAttribute('role', 'status');
    el.innerHTML = `<span>${esc(msg)}</span>` + (action ? `<button type="button">${esc(action.label)}</button>` : '');
    if (action) el.querySelector('button').onclick = () => { el.remove(); action.fn(); };
    $('#layer').appendChild(el); toastTimer = setTimeout(() => el.remove(), action ? 7000 : 3000);
  }
  /* Saves, then says what happened. If the phone refused to store it, it says that instead. */
  function saved(msg, action) {
    if (MM.save()) toast(msg, action); else toast('Not saved. Your phone storage is full.');
  }
  function withUndo(msg, change) {
    const before = MM.snap(); change(); saved(msg, { label: 'Undo', fn: () => { MM.unsnap(before); toast('Put back'); } });
  }
  function ask(o) {
    return new Promise((res) => {
      const el = document.createElement('div'); el.className = 'scrim dialog'; el.dataset.dialog = '1';
      el.innerHTML = `<div class="box" role="alertdialog" aria-modal="true" aria-label="${esc(o.title)}"><h3>${esc(o.title)}</h3><p>${esc(o.body || '')}</p><div class="btns"><button class="btn second" data-r="0">${esc(o.cancel || 'Cancel')}</button><button class="btn ${o.danger ? 'danger' : ''}" data-r="1">${esc(o.ok || 'OK')}</button></div></div>`;
      if (o.z) el.style.zIndex = o.z;
      el.onclick = (e) => { const b = e.target.closest('[data-r]'); if (b || e.target === el) { el.remove(); res(!!(b && b.dataset.r === '1')); } };
      $('#layer').appendChild(el); el.querySelector('[data-r="0"]').focus();
    });
  }
  /* ---------- our own lists and calendar, in place of Android's grey ones ---------- */
  const DAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'], FULLDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const boxLabel = (t) => t.getAttribute('aria-label') || (t.id && $(`label[for="${t.id}"]`) ? $(`label[for="${t.id}"]`).textContent : 'Choose');
  function popup(t, cls) {
    if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur(); /* closes the keyboard */
    const el = document.createElement('div'); el.className = 'scrim dialog pick'; el.innerHTML = `<div class="box ${cls}" role="dialog" aria-modal="true" aria-label="${esc(boxLabel(t))}"></div>`;
    const put = (v) => { el.remove(); if (!t.isConnected || t.value === v) return; t.value = v; ['input', 'change'].forEach((n) => t.dispatchEvent(new Event(n, { bubbles: true }))); };
    $('#layer').appendChild(el); return { el, box: el.firstChild, put };
  }
  function pickList(t) {
    const { el, box, put } = popup(t, 'opts'), bal = MM.balances(), isAcc = [...t.options].some((o) => o.value === '@' || MM.acc(o.value));
    box.innerHTML = `<h3>${esc(boxLabel(t))}</h3><div role="listbox">${[...t.options].map((o) => { const a = isAcc && MM.acc(o.value); return `<button type="button" class="row" role="option" aria-selected="${o.selected}" data-v="${esc(o.value)}">${isAcc ? tile(a ? accIcon(a.type) : o.value === '@' ? 'users' : 'wallet') : ''}<span class="grow"><span class="t1">${esc(a ? a.name : o.textContent)}</span>${a ? `<span class="t2 num">${money(bal[a.id], a.currency)}</span>` : o.value === '@' ? '<span class="t2">Family or a friend</span>' : ''}</span>${o.selected ? ic('check') : ''}</button>`; }).join('')}</div>`;
    el.onclick = (e) => { const b = e.target.closest('[data-v]'); if (b) put(b.dataset.v); else if (e.target === el) el.remove(); };
    const on = $('[aria-selected="true"]', box); if (on) { on.scrollIntoView({ block: 'center' }); on.focus({ preventScroll: true }); }
  }
  function pickDate(t) {
    const { el, box, put } = popup(t, 'cal'), now = MM.today(), max = t.max || '9999-12-31', free = t.id !== 'date' && t.id !== 'rn';
    let ym = (t.value || now).slice(0, 7), months = false;
    const two = (n) => String(n).padStart(2, '0'), move = (k) => { let [y, m] = ym.split('-').map(Number); m += k; while (m < 1) { m += 12; y--; } while (m > 12) { m -= 12; y++; } ym = `${y}-${two(m)}`; };
    const draw = () => {
      const [y, m] = ym.split('-').map(Number), first = new Date(y, m - 1, 1).getDay(), len = new Date(y, m, 0).getDate(); let cells = '';
      if (months) for (let i = 1; i <= 12; i++) { const k = `${y}-${two(i)}`; cells += `<button type="button" data-m="${k}" ${k > max.slice(0, 7) ? 'disabled' : ''} aria-pressed="${k === (t.value || now).slice(0, 7)}">${MM.monthLabel(k, true)}</button>`; }
      else for (let i = 0; i < 42; i++) { const d = i - first + 1; if (d < 1 || d > len) { cells += '<span></span>'; continue; } const v = `${ym}-${two(d)}`; cells += `<button type="button" data-v="${v}" class="num ${v === now ? 'now' : ''}" ${v > max ? 'disabled' : ''} aria-pressed="${v === t.value}" aria-label="${FULLDAYS[i % 7]} ${dateText(v)}">${d}</button>`; }
      box.innerHTML = `<div class="calhead"><button type="button" class="icon-btn" data-k="-1" aria-label="${months ? 'Year before' : 'Month before'}">${ic('back')}</button><button type="button" class="mon" data-k="m" aria-label="Choose a month">${months ? y : MM.monthLabel(ym)}</button><button type="button" class="icon-btn" data-k="1" aria-label="${months ? 'Next year' : 'Next month'}" ${(months ? `${y + 1}-01` : `${ym}-99`) > max ? 'disabled' : ''}>${ic('next')}</button></div>
        ${months ? '' : `<div class="week" aria-hidden="true">${DAYS.map((d) => `<span>${d}</span>`).join('')}</div>`}<div class="${months ? 'months' : 'days'}">${cells}</div>
        <div class="btns"><button type="button" class="btn second" data-k="${free && t.value ? 'clear' : 'x'}">${free && t.value ? 'No date' : 'Cancel'}</button><button type="button" class="btn" data-v="${now}">Today</button></div>`;
    };
    el.onclick = (e) => {
      const b = e.target.closest('button'); if (e.target === el) return el.remove(); if (!b) return; const k = b.dataset.k;
      if (b.dataset.v) return put(b.dataset.v); if (k === 'x') return el.remove(); if (k === 'clear') return put('');
      if (b.dataset.m) { ym = b.dataset.m; months = false; } else if (k === 'm') months = !months; else move(Number(k) * (months ? 12 : 1)); draw();
      const same = $(`[data-k="${k}"]`, box); if (same && !same.disabled) same.focus();
    };
    draw();
  }
  const ownBox = (t) => t && t.matches && !t.disabled && (t.matches('select') ? pickList : t.matches('input[type="date"]') ? pickDate : null);
  document.addEventListener('mousedown', (e) => { if (ownBox(e.target)) e.preventDefault(); }, true); /* Android opens its own list on this */
  document.addEventListener('click', (e) => { const f = ownBox(e.target); if (f) { e.preventDefault(); f(e.target); } }, true);
  document.addEventListener('keydown', (e) => { if (e.target.matches && e.target.matches('select') && ['Enter', ' ', 'ArrowDown', 'ArrowUp'].includes(e.key)) { e.preventDefault(); pickList(e.target); } }, true);
  function removeSheet() { const s = $('#layer > .scrim[data-sheet]'); if (s) s.remove(); }
  function closeSheet() {
    if (catReturn && draft) { catReturn = false; renderTx(); return; } /* back from "New category" to the entry being typed */
    catReturn = false; removeSheet(); draft = null;
  }
  function endSheet() { catReturn = false; removeSheet(); draft = null; }
  function openSheet(title, html) {
    const top = $('#layer .sheet .body') && draft ? $('#layer .sheet .body').scrollTop : 0; removeSheet();
    const el = document.createElement('div'); el.className = 'scrim'; el.dataset.sheet = '1';
    el.innerHTML = `<div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="head"><h3>${esc(title)}</h3><button type="button" class="icon-btn" data-act="closeSheet" aria-label="Close">${ic('x')}</button></div>${html}</div>`;
    let dirty = !!(draft && draft.touched);
    el.addEventListener('input', () => { dirty = true; });
    el.addEventListener('click', (e) => { if (e.target === el && !dirty) closeSheet(); }); /* a stray tap outside never throws away typed text */
    $('#layer').appendChild(el); fitBoxes(el); $('.body', el).scrollTop = top; return el;
  }
  const form = (name, id, body, save, extra) => `<form data-form="${name}" data-id="${id || ''}" autocomplete="off" novalidate><div class="body">${body}${extra || ''}</div><div class="foot"><button class="btn full-w" type="submit">${save}</button></div></form>`;
  const dangerBtn = (act, id, label) => `<button type="button" class="btn danger full-w gap" data-act="${act}" data-id="${id}">${ic('trash')}${label}</button>`;
  /* Shows the problem right under the box it belongs to. */
  function bad(f, name, msg) {
    $$('.err', f).forEach((e) => e.remove()); $$('[aria-invalid]', f).forEach((e) => e.removeAttribute('aria-invalid'));
    const el = f.elements[name], box = el.closest('.field') || el.parentNode, m = document.createElement('span'); m.className = 'err'; m.setAttribute('role', 'alert'); m.textContent = msg;
    el.setAttribute('aria-invalid', 'true'); box.appendChild(m); el.focus(); return false;
  }

  /* ---------- shared pieces ---------- */
  function topbar(title, sub) {
    const h = S().settings.hide;
    return `<header class="topbar"><h1>${esc(title)}</h1><button class="icon-btn" data-act="toggleHide" aria-label="${h ? 'Show' : 'Hide'} amounts">${ic(h ? 'eyeoff' : 'eye')}</button>${sub ? `<button class="icon-btn" data-act="leave" aria-label="Close">${ic('x')}</button>` : `<button class="icon-btn" data-act="nav" data-id="settings" aria-label="Settings">${ic('gear')}</button>`}</header>`;
  }
  const periodNav = (scope, label, atEnd) => `<div class="period"><button class="icon-btn" data-act="step" data-scope="${scope}" data-dir="-1" aria-label="Earlier">${ic('back')}</button><b aria-live="polite">${label}</b><button class="icon-btn" data-act="step" data-scope="${scope}" data-dir="1" aria-label="Later" ${atEnd ? 'disabled' : ''}>${ic('next')}</button></div>`;
  const empty = (title, body, act, label) => `<div class="empty"><b>${esc(title)}</b>${esc(body)}${act ? `<br><button class="btn second" data-act="${act}">${esc(label)}</button>` : ''}</div>`;
  const fig = (lab, val, cls, dot) => `<div><span class="lab">${dot ? `<i class="dot" style="background:${dot}"></i>` : ''}${lab}</span><b class="num ${cls || ''}">${val}</b></div>`;
  /* One entry. forAcc = shown inside that account, so transfers get a plus or minus. */
  const who = (t) => (S().people.find((p) => p.id === t.person) || { name: 'Someone' }).name;
  /* A loan is never red or green spending: it shows plainly, and with a plus or minus only inside an account or a person. */
  function loanRow(t, forAcc, dated, forWho) {
    const L = MM.LOAN[t.kind], a = MM.acc(t.accountId), bits = [], sign = forAcc ? L.acct : forWho ? L.owe : 0;
    if (dated || forWho) bits.push(dayLabel(t.date)); if (!forWho) bits.push(L.word); if (!forAcc && a) bits.push(esc(a.name)); if (forWho && t.desc) bits.push(esc(t.desc));
    const main = forWho ? money(t.loanAmt, t.loanCur) : money(t.amount, t.currency), other = t.loanCur !== t.currency ? `<small>${forWho ? money(t.amount, t.currency) : 'for ' + money(t.loanAmt, t.loanCur)}</small>` : '';
    return `<button class="row" data-act="editTx" data-id="${t.id}">${tile('loan')}<span class="grow"><span class="t1">${forWho ? L.word : esc(who(t))}</span><span class="t2">${bits.join(' · ')}</span></span><span class="amt num">${sign ? (sign > 0 ? '+' : '−') : ''}${main}${other}</span></button>`;
  }
  function txRow(t, forAcc, dated) {
    if (t.type === 'loan') return loanRow(t, forAcc, dated);
    const c = MM.cat(t.type, t.category), a = MM.acc(t.accountId), b = t.toAccountId ? MM.acc(t.toAccountId) : null; if (!a) return '';
    const bits = []; if (!MM.isDone(t)) bits.push('Upcoming'); else if (dated) bits.push(dayLabel(t.date));
    if (t.type === 'transfer') bits.push(`${esc(a.name)} → ${b ? esc(b.name) : 'deleted account'}`); else { if (t.toName ? true : t.desc && !dated) bits.push(esc(c.label)); if (t.toName && t.desc) bits.push(esc(t.desc)); if (!forAcc) bits.push(esc(a.name)); }
    let amt, small = '';
    if (t.type === 'income') amt = `<span class="pos">+${money(t.amount, t.currency)}</span>`;
    else if (t.type === 'expense') { amt = '−' + money(t.amount, t.currency); if (t.toName && t.toCur !== t.currency) small = `<small>→ ${money(t.toAmount, t.toCur)}</small>`; }
    else if (forAcc && t.toAccountId === forAcc && b) amt = `<span class="pos">+${money(MM.num(t.toAmount, t.amount), b.currency)}</span>`;
    else { amt = (forAcc ? '−' : '') + money(t.amount, t.currency); if (b && b.currency !== t.currency) small = `<small>→ ${money(MM.num(t.toAmount, t.amount), b.currency)}</small>`; }
    return `<button class="row" data-act="editTx" data-id="${t.id}">${tile(c.icon)}<span class="grow"><span class="t1">${esc(t.toName || t.desc || c.label)}</span><span class="t2">${t.recurringId ? ic('repeat', 'xs') : ''}${bits.join(' · ') || typeName(a.type)}</span></span><span class="amt num">${amt}${small}</span></button>`;
  }
  /* The passbook: entries by day in one list, with the day's result on the right. */
  function ledger(all, forAcc) {
    const shown = all.slice(0, ui.limit), days = []; const cur = forAcc ? MM.acc(forAcc).currency : base();
    shown.forEach((t) => { const g = days[days.length - 1]; if (g && g.d === t.date) g.items.push(t); else days.push({ d: t.date, items: [t] }); });
    const effect = (t) => {
      if (t.type === 'loan') return forAcc ? MM.LOAN[t.kind].acct * t.amount : t.kind === 'lost' ? -MM.convert(t.amount, t.currency, cur) : t.kind === 'letoff' ? MM.convert(t.amount, t.currency, cur) : 0;
      if (forAcc) return t.toAccountId === forAcc ? MM.num(t.toAmount, t.amount) : t.type === 'income' ? t.amount : -(t.amount + MM.num(t.fee));
      return t.type === 'transfer' ? -MM.convert(MM.num(t.fee), t.currency, cur) : (t.type === 'income' ? 1 : -1) * MM.convert(t.amount + (t.type === 'income' ? 0 : MM.num(t.fee)), t.currency, cur);
    };
    return `<div class="list">${days.map((g) => { const net = MM.roundTo(g.items.reduce((s, t) => s + effect(t), 0), cur); return `<div class="day"><span>${dayLabel(g.d)}</span><span class="num">${net && g.items.length > 1 ? money(net, cur, { sign: true }) : ''}</span></div>${g.items.map((t) => txRow(t, forAcc)).join('')}`; }).join('')}</div>` +
      (all.length > shown.length ? `<button class="btn second full-w gap" data-act="more">Show more (${all.length - shown.length})</button>` : '');
  }
  const newest = (a, b) => b.date.localeCompare(a.date) || b.created - a.created;
  const BUD = [['Over', 'neg', 'over'], ['Almost full', 'warn', 'warn'], ['OK', 'pos', '']];
  const budState = (p) => (p > 1 ? 0 : p >= 0.8 ? 1 : 2);
  const budList = (ym) => S().budgets.map((b) => { const spent = MM.roundTo(MM.spentInCategory(b.category, ym, b.currency), b.currency); return { b, spent, p: spent / b.limit }; }).sort((x, y) => y.p - x.p);
  function budRow({ b, spent, p }) {
    const c = MM.cat('expense', b.category), [word, tone, bar] = BUD[budState(p)], left = b.limit - spent;
    return `<button class="block" data-act="editBudget" data-id="${b.id}"><span class="line">${tile(c.icon)}<span class="grow t1">${esc(c.label)}</span><span class="amt num ${left < 0 ? 'neg' : ''}">${left < 0 ? `${money(-left, b.currency)} over` : `${money(left, b.currency)} left`}</span></span>
      <span class="bar ${bar}" style="display:block" role="progressbar" aria-label="${esc(c.label)}" aria-valuenow="${Math.min(100, Math.round(p * 100))}" aria-valuemin="0" aria-valuemax="100"><i style="width:${Math.min(100, p * 100).toFixed(1)}%"></i></span>
      <span class="line low"><span class="num">${money(spent, b.currency)} of ${money(b.limit, b.currency)}</span><span class="state ${tone}">${ic(['alert', 'clock', 'check'][budState(p)], 'sm')}${word}</span></span></button>`;
  }
  const dueRow = (x) => { if (x.personId) return `<button class="row" data-act="openPerson" data-id="${x.personId}">${tile('users')}<span class="grow"><span class="t1">${esc(x.desc)}</span><span class="t2">${dayLabel(x.date)} · ${x.type === 'income' ? 'pays you back' : 'you pay back'}</span></span><span class="amt num ${x.type === 'income' ? 'pos' : ''}">${x.type === 'income' ? '+' : '−'}${money(x.amount, x.currency)}</span></button>`; const c = MM.cat(x.type, x.category), a = MM.acc(x.accountId); return `<button class="row" data-act="${x.recId ? 'editRec' : 'editTx'}" data-id="${x.recId || x.txId}">${tile(c.icon)}<span class="grow"><span class="t1">${esc(x.desc || c.label)}</span><span class="t2">${dayLabel(x.date)} · ${esc(a.name)}</span></span><span class="amt num ${x.type === 'income' ? 'pos' : ''}">${x.type === 'income' ? '+' : '−'}${money(x.amount, x.currency)}</span></button>`; };

  /* One person: name, what is open, and Late when the return date has passed. */
  const owesWord = (x) => { const p = x.open.some((c) => x.by[c] > 0), m = x.open.some((c) => x.by[c] < 0); return p && m ? 'You both owe' : p ? 'Owes you' : m ? 'You owe' : 'All settled'; };
  /* only: show just this currency. Without it, everything between the two of you. */
  function personRow(x, only) {
    const amts = (only ? [only] : x.open).map((c) => money(Math.abs(x.by[c]), c)), due = x.open.length && x.p.due && !x.late ? ` · by ${shortDate(x.p.due)}` : '';
    return `<button class="row" data-act="openPerson" data-id="${x.p.id}">${tile('users')}<span class="grow"><span class="t1">${esc(x.p.name)}</span><span class="t2">${only ? (x.by[only] > 0 ? 'Owes you' : 'You owe') : owesWord(x)}${due}${x.late ? ` · <b class="warn nb">Late since ${shortDate(x.p.due)}</b>` : ''}</span></span>${amts.length ? `<span class="amt num">${amts[0]}${amts.slice(1).map((a) => `<small>${a}</small>`).join('')}</span>` : ic('check', 'sm')}</button>`;
  }
  const moveCard = () => { if (S().settings.noMove) return ''; const n = MM.oldLoans().groups.reduce((t, g) => t + g.ids.length, 0); return n ? `<div class="list gap"><button class="row" data-act="openMove">${tile('users')}<span class="grow"><span class="t1">Move your old loans</span><span class="t2 wrap">${plural(n, 'entry', 'entries')} counted as spending or income ${n === 1 ? 'is' : 'are'} really money you lent or got back.</span></span>${ic('next', 'sm')}</button></div>` : ''; };

  /* Money in and out of one account in a month. Transfers and loans count here, because the money really moved. */
  function accFlow(id, ym) {
    const f = { inc: 0, exp: 0 };
    S().transactions.forEach((t) => { if (MM.ymOf(t.date) !== ym || !MM.isDone(t)) return; if (t.type === 'loan') { const v = t.accountId === id ? MM.LOAN[t.kind].acct * t.amount : 0; if (v > 0) f.inc += v; else f.exp -= v; return; } if (t.toAccountId === id) f.inc += MM.num(t.toAmount, t.amount); else if (t.accountId === id) { if (t.type === 'income') f.inc += t.amount; else f.exp += t.amount + MM.num(t.fee); } });
    return f;
  }

  /* Loans in one currency: who, and both totals. Currencies are never mixed here. */
  function owedIn(c) {
    const who = MM.people().filter((x) => x.open.includes(c)).sort((a, b) => b.late - a.late || Math.abs(b.by[c]) - Math.abs(a.by[c])); let mine = 0, theirs = 0;
    who.forEach((x) => { if (x.by[c] > 0) mine += x.by[c]; else theirs -= x.by[c]; }); return { who, mine: MM.roundTo(mine, c), theirs: MM.roundTo(theirs, c) };
  }
  const owedCurs = () => { const b = base(); return [...new Set(MM.people().flatMap((x) => x.open))].sort((x, y) => (y === b) - (x === b) || x.localeCompare(y)); };
  /* The Home list follows the card on top: a bank card shows loans in that bank's money, the last card shows everyone. */
  function owedHome() {
    const s = S(), curs = owedCurs(); if (!curs.length) return ''; const a = s.accounts.length > 1 ? s.accounts[ui.card] : null, c = a ? a.currency : '', b = base(), mixed = !c && curs.some((x) => x !== b);
    const all = c ? owedIn(c) : { who: MM.people().filter((x) => x.open.length), ...MM.owedTotals() }, more = all.who.length - 3;
    const total = (t, v) => (v ? `<div class="row total">${tile('users')}<span class="grow"><span class="t1">${t}</span><span class="t2 wrap">Not part of your balance</span></span><span class="amt num">${mixed ? '≈ ' : ''}${money(v, c || b)}</span></div>` : '');
    return `<h2 class="sec">Lent and borrowed<button class="link" data-act="nav" data-id="people">See all</button></h2><div class="list">${all.who.slice(0, 3).map((x) => personRow(x, c)).join('') || `<div class="row"><span class="grow t2">No open loans in ${c}</span></div>`}${more > 0 ? `<button class="row" data-act="nav" data-id="people">${tile('dots')}<span class="grow t1">${more} more</span>${ic('next', 'sm')}</button>` : ''}${total('People owe you', all.mine)}${total('You owe', all.theirs)}</div>`;
  }

  /* =================== HOME =================== */
  function viewHome() {
    const s = S(), cur = thisMonth(), nw = MM.netWorth(), st = MM.stats(cur), b = base(), mon = MM.monthLabel(cur, true);
    let html = topbar(s.settings.name ? 'Hi, ' + s.settings.name : 'Home');
    /* One card for each account with its own real balance, then everything together. Swipe between them. */
    const card = (id, lab, amount, c, sub, f) => `<button type="button" class="hero" data-act="openCard" data-id="${id}"><span class="lab">${esc(lab)}</span><span class="big">${bigMoney(amount, c)}</span><span class="lab">${sub}</span><span class="grid2">${fig(`In · ${mon}`, money(f.inc, c))}${fig(`Out · ${mon}`, money(f.exp, c))}</span></button>`;
    const cards = s.accounts.map((a) => { const v = nw.balances[a.id]; return card(a.id, a.name, v, a.currency, a.currency === b ? typeName(a.type) : `≈ ${money(MM.convert(v, a.currency, b), b)}`, accFlow(a.id, cur)); });
    if (cards.length !== 1) cards.push(card('', 'All accounts together', nw.total, b, s.accounts.some((a) => a.currency !== b) ? `In ${b}, by your exchange rates` : 'Total balance', st));
    html += `<div class="cards ${cards.length > 1 ? 'many' : ''}" role="group" aria-label="Your balances">${cards.join('')}</div>${cards.length > 1 ? `<div class="pager" aria-hidden="true">${cards.map(() => '<i></i>').join('')}</div>` : ''}`;
    html += `<div class="quick"><button data-act="addTx" data-id="income">${ic('plus', 'sm')}Income</button><button data-act="addTx" data-id="expense">${ic('minus', 'sm')}Expense</button><button data-act="addTx" data-id="transfer">${ic('swap', 'sm')}Transfer</button><button data-act="addTx" data-id="loan">${ic('loan', 'sm')}Lend</button></div>` + moveCard();

    const last = s.settings.lastBackup, days = last ? Math.round((MM.parseD(MM.today()) - MM.parseD(last)) / 864e5) : null;
    if (s.transactions.length >= 15 && (days === null || days > 30)) html += `<div class="list gap"><button class="row" data-act="backupNow">${tile('shield')}<span class="grow"><span class="t1">Make a backup</span><span class="t2 wrap">${days === null ? 'You don\'t have one yet.' : `Your last one is ${days} days old.`} Your records are only on this phone.</span></span>${ic('next', 'sm')}</button></div>`;

    html += `<h2 class="sec">Accounts<button class="link" data-act="newAccount">Add</button></h2><div class="list">` + (s.accounts.length ? s.accounts.map((a) => {
      const v = nw.balances[a.id];
      return `<button class="row" data-act="openAcc" data-id="${a.id}">${tile(accIcon(a.type))}<span class="grow"><span class="t1">${esc(a.name)}</span><span class="t2">${typeName(a.type)}</span></span><span class="amt num ${v < 0 && !s.settings.hide ? 'neg' : ''}">${money(v, a.currency)}${a.currency !== b ? `<small>≈ ${money(MM.convert(v, a.currency, b), b)}</small>` : ''}</span></button>`;
    }).join('') : empty('No accounts yet', 'Add the place where your money is kept.', 'newAccount', 'Add an account')) + `</div>`;

    html += `<div id="owed">${owedHome()}</div>`;

    const to = MM.addDays(MM.today(), 30), up = MM.upcoming(to);
    if (up.length) {
      const after = nw.total + up.reduce((t, x) => t + (x.type === 'income' ? 1 : -1) * MM.convert(x.amount, x.currency, b), 0);
      html += `<h2 class="sec">Coming up in 30 days<button class="link" data-act="goPlan" data-id="recurring">See all</button></h2><div class="list">${up.slice(0, 3).map(dueRow).join('')}
        <div class="row total">${tile('trend')}<span class="grow"><span class="t1">You'll have</span><span class="t2 wrap">On ${shortDate(to)}, if nothing else changes</span></span><span class="amt num">${money(after, b)}</span></div></div>`;
    }
    const buds = budList(cur);
    html += `<h2 class="sec">Budgets this month${buds.length ? '<button class="link" data-act="goPlan" data-id="budgets">See all</button>' : ''}</h2><div class="list">${buds.length ? buds.slice(0, 3).map(budRow).join('') : empty('No budgets yet', 'Pick a category and set how much you want to spend in a month.', 'newBudget', 'Add a budget')}</div>`;
    const recent = s.transactions.filter((t) => MM.isDone(t)).sort(newest).slice(0, 5);
    html += `<h2 class="sec">Latest${recent.length ? '<button class="link" data-act="seeAll">See all</button>' : ''}</h2>` + (recent.length ? `<div class="list">${recent.map((t) => txRow(t, null, true)).join('')}</div>` : `<div class="list">${empty('Nothing here yet', 'Tap + to add your first income or expense.', 'addTxExpense', 'Add an expense')}</div>`);
    return html;
  }

  /* =================== ACTIVITY =================== */
  function filtered() {
    const q = ui.q.trim().toLowerCase(), qn = q.replace(/,/g, '');
    const text = (t) => { const a = MM.acc(t.accountId), b = t.toAccountId ? MM.acc(t.toAccountId) : null; if (t.type === 'loan') return [who(t), t.desc, 'loan', MM.LOAN[t.kind].word, t.kind === 'lost' ? MM.cat('expense', 'Loss').label : '', a && a.name].join(' ').toLowerCase(); return [t.toName, t.desc, MM.cat(t.type, t.category).label, a && a.name, b && b.name, t.note].join(' ').toLowerCase(); };
    return S().transactions.filter((t) => (ui.actType === 'all' || t.type === ui.actType || (ui.actType === 'transfer' && t.toName)) && (ui.actMonth === 'all' || MM.ymOf(t.date) === ui.actMonth) && (ui.actAcc === 'all' || t.accountId === ui.actAcc || t.toAccountId === ui.actAcc) &&
      (!q || text(t).includes(q) || (/^\d[\d.]*$/.test(qn) && String(t.amount).startsWith(qn)))).sort(newest);
  }
  function actList() {
    const all = filtered(), b = base();
    if (!all.length) return `<div class="list">${S().transactions.length ? empty('Nothing found', 'Try another word, or clear the filters.', 'clearFilters', 'Clear filters') : empty('Nothing here yet', 'Your income, expenses and transfers will show here.', 'addTxExpense', 'Add an expense')}</div>`;
    let inc = 0, exp = 0; all.forEach((t) => { if (!MM.isDone(t) || (t.type === 'loan' && t.kind !== 'lost' && t.kind !== 'letoff')) return; if (t.type === 'transfer') { exp += MM.convert(MM.num(t.fee), t.currency, b); return; } const v = MM.convert(t.amount + (t.toName ? MM.num(t.fee) : 0), t.currency, b); if (t.type === 'income' || t.kind === 'letoff') inc += v; else exp += v; });
    return `<div class="card grid2" style="margin-bottom:16px">${fig('In', money(inc, b), 'pos')}${fig('Out', money(exp, b))}</div>` + ledger(all);
  }
  function viewActivity() {
    const s = S(), months = MM.monthsPresent(); if (!months.includes(ui.actMonth)) ui.actMonth = 'all'; if (!MM.acc(ui.actAcc)) ui.actAcc = 'all';
    return topbar('Activity') + `<div class="search"><div>${ic('search')}<input id="q" type="search" placeholder="Search" value="${esc(ui.q)}" aria-label="Search by name, category, account or amount"></div><button class="icon-btn" data-act="openReport" aria-label="Save a report">${ic('download')}</button></div>
      <div class="two tight"><select id="fMonth" aria-label="Month"><option value="all">All months</option>${months.map((m) => `<option value="${m}" ${ui.actMonth === m ? 'selected' : ''}>${MM.monthLabel(m)}</option>`).join('')}</select>
      <select id="fAcc" aria-label="Account"><option value="all">All accounts</option>${s.accounts.map((a) => `<option value="${a.id}" ${ui.actAcc === a.id ? 'selected' : ''}>${esc(a.name)}</option>`).join('')}</select></div>
      <div class="chips fill" style="margin-top:8px;margin-bottom:16px">${[['all', 'All'], ['expense', 'Expense'], ['income', 'Income'], ['transfer', 'Transfer'], ['loan', 'Loans']].map(([k, l]) => `<button class="chip" data-act="filterType" data-id="${k}" aria-pressed="${ui.actType === k}">${l}</button>`).join('')}</div><div id="actList">${actList()}</div>`;
  }
  const refreshList = () => { ui.limit = 60; $('#actList').innerHTML = actList(); };

  /* =================== ONE ACCOUNT =================== */
  function viewAccount() {
    const a = MM.acc(ui.acc); if (!a) { ui.tab = 'home'; return viewHome(); }
    const v = MM.balances()[a.id], cur = thisMonth(), mon = MM.monthLabel(cur, true), all = S().transactions.filter((t) => t.accountId === a.id || t.toAccountId === a.id).sort(newest);
    const { inc, exp: out } = accFlow(a.id, cur);
    return topbar(a.name, true) + `<div class="card"><div class="s1 muted">${v < 0 ? 'You owe' : 'Balance'} · ${typeName(a.type)}</div><div class="lead">${bigMoney(Math.abs(v), a.currency)}</div>${a.currency !== base() ? `<div class="s1 muted num">≈ ${money(MM.convert(Math.abs(v), a.currency, base()), base())}</div>` : ''}
      <div class="grid2" style="margin-top:16px">${fig(`In · ${mon}`, money(inc, a.currency), 'pos')}${fig(`Out · ${mon}`, money(out, a.currency))}</div></div>
      <div class="btns gap"><button class="btn second" data-act="fixBalance" data-id="${a.id}">Correct balance</button><button class="btn second" data-act="editAccount" data-id="${a.id}">Edit account</button></div>
      <h2 class="sec">History</h2>` + (all.length ? ledger(all, a.id) : `<div class="list">${empty('Nothing here yet', 'Entries for this account will show here.')}</div>`);
  }

  /* =================== PEOPLE: LENT AND BORROWED =================== */
  function viewPeople() {
    const all = MM.people(), done = all.filter((x) => !x.open.length), curs = owedCurs();
    /* One box for each currency, with its own totals */
    const box = (c, i) => { const o = owedIn(c); return `<div class="list ${i ? 'gap' : ''}"><div class="block"><div class="grid2">${fig('People owe you', money(o.mine, c), 'pos')}${fig('You owe', money(o.theirs, c))}</div></div>${o.who.map((x) => personRow(x, c)).join('')}</div>`; };
    return topbar('Lent and borrowed', true) + (curs.length ? curs.map(box).join('') : `<div class="list">${empty(all.length ? 'All settled' : 'No loans yet', all.length ? 'Nobody owes anything right now.' : 'Lend or borrow, and MoneyMate remembers who owes what.')}</div>`) + moveCard() + `<button class="btn second full-w gap" data-act="addTx" data-id="loan">${ic('plus', 'sm')}Lend or borrow</button>` +
      (done.length ? `<h2 class="sec">Settled</h2><div class="list">${done.map((x) => personRow(x)).join('')}</div>` : '');
  }
  function viewPerson() {
    const x = MM.people().find((y) => y.p.id === ui.person); if (!x) { ui.tab = 'people'; return viewPeople(); }
    const list = S().transactions.filter((t) => t.person === x.p.id).sort(newest), owesMe = x.open.some((c) => x.by[c] > 0);
    return topbar(x.p.name, true) + `<div class="card"><div class="s1 muted">${owesWord(x)}</div>${x.open.length ? x.open.map((c) => `<div class="lead">${bigMoney(Math.abs(x.by[c]), c)}</div>`).join('') : `<div class="lead">${bigMoney(0, base())}</div>`}<div class="s1 ${x.late ? 'warn' : 'muted'}">${x.open.length ? (x.p.due ? (x.late ? `Late since ${shortDate(x.p.due)}` : `By ${shortDate(x.p.due)}`) : 'No return date') : 'Nothing left to pay'}</div></div>
      <div class="btns gap">${x.open.length ? `<button class="btn" data-act="payLoan" data-id="${x.p.id}">Paid back</button>` : ''}<button class="btn second" data-act="moreLoan" data-id="${x.p.id}">Lend or borrow</button><button class="btn second" data-act="editPerson" data-id="${x.p.id}">Name and date</button>${x.open.length ? `<button class="btn second" data-act="dropLoan" data-id="${x.p.id}">${owesMe ? 'Not coming back' : 'No need to pay'}</button>` : ''}</div>
      <h2 class="sec">History</h2><div class="list">${list.map((t) => loanRow(t, null, false, true)).join('')}</div>`;
  }

  /* =================== PLAN =================== */
  function viewPlan() {
    const s = S(), b = base(); let body = '';
    if (ui.planTab === 'budgets') {
      const ym = ui.budMonth, list = budList(ym), now = ym === thisMonth(); let lim = 0, sp = 0;
      list.forEach((x) => { lim += MM.convert(x.b.limit, x.b.currency, b); sp += MM.convert(x.spent, x.b.currency, b); });
      const left = lim - sp, daysLeft = MM.daysIn(ym) - Number(MM.today().slice(8)) + 1, p = lim ? sp / lim : 0;
      body = periodNav('bud', MM.monthLabel(ym), ym >= thisMonth());
      if (list.length) body += `<div class="card"><div class="s1 muted">${left < 0 ? 'Over your budgets' : now ? 'Left to spend' : 'Not spent'}</div><div class="lead ${left < 0 ? 'neg' : ''}">${bigMoney(Math.abs(left), b)}</div><div class="bar ${BUD[budState(p)][2]}" style="margin:8px 0"><i style="width:${Math.min(100, p * 100).toFixed(1)}%"></i></div><div class="line low num"><span>${money(sp, b)} of ${money(lim, b)}</span>${now && left > 0 ? `<span>${money(left / daysLeft, b)} a day for ${plural(daysLeft, 'day')}</span>` : ''}</div></div><div class="list gap">${list.map(budRow).join('')}</div>`;
      else body += `<div class="list">${empty('No budgets yet', 'A budget is how much you want to spend on one thing in a month, like Groceries.')}</div>`;
      body += `<button class="btn second full-w gap" data-act="newBudget">${ic('plus', 'sm')}Add a budget</button>`;
    } else if (ui.planTab === 'goals') {
      body = `<div style="height:16px"></div>` + (s.goals.length ? s.goals.map((g) => {
        const p = Math.min(1, g.saved / g.target), done = g.saved >= g.target; let hint = '';
        if (g.deadline && !done) { const months = Math.max(1, Math.round((MM.parseD(g.deadline) - MM.parseD(MM.today())) / (30.44 * 864e5))); hint = g.deadline < MM.today() ? `The date you set (${shortDate(g.deadline)}) has passed.` : `Save ${money((g.target - g.saved) / months, g.currency)} a month to get there by ${MM.monthLabel(MM.ymOf(g.deadline))}.`; }
        return `<div class="card"><div class="line">${tile('target')}<span class="grow t1">${esc(g.name)}</span>${done ? `<span class="state pos s2">${ic('check', 'sm')}Done</span>` : `<b class="num">${Math.floor(p * 100)}%</b>`}</div><div class="bar" style="margin:16px 0 8px"><i style="width:${(p * 100).toFixed(1)}%"></i></div><div class="s1 muted num">${money(g.saved, g.currency)} of ${money(g.target, g.currency)}</div>${hint ? `<div class="s1 muted" style="margin-top:4px">${hint}</div>` : ''}
        <div class="btns gap"><button class="btn second" data-act="fundGoal" data-id="${g.id}">Add or take out</button><button class="btn second" data-act="editGoal" data-id="${g.id}">Edit goal</button></div></div>`;
      }).join('') : `<div class="list">${empty('No goals yet', 'Name something you\'re saving for and watch it grow.')}</div>`) + `<button class="btn second full-w gap" data-act="newGoal">${ic('plus', 'sm')}Add a goal</button>`;
    } else {
      const list = [...s.recurring].sort((x, y) => y.active - x.active || x.next.localeCompare(y.next)); let inc = 0, out = 0;
      list.forEach((r) => { const a = MM.acc(r.accountId); if (!r.active || !a) return; const v = MM.convert(MM.perMonth(r), a.currency, b); if (r.type === 'income') inc += v; else out += v; });
      body = `<div style="height:16px"></div>` + (list.length ? `<div class="card grid2">${fig('Comes in each month', money(inc, b), 'pos')}${fig('Goes out each month', money(out, b))}</div><div class="list gap">${list.map((r) => { const c = MM.cat(r.type, r.category), a = MM.acc(r.accountId); return `<button class="row" data-act="editRec" data-id="${r.id}">${tile(c.icon)}<span class="grow"><span class="t1">${esc(r.desc || c.label)}</span><span class="t2">${r.active ? `${MM.FREQS[r.freq]} · next ${shortDate(r.next)}` : 'Paused'}</span></span><span class="amt num ${r.type === 'income' && r.active ? 'pos' : ''} ${r.active ? '' : 'muted'}">${r.type === 'income' ? '+' : '−'}${money(r.amount, a ? a.currency : b)}</span></button>`; }).join('')}</div>` : `<div class="list">${empty('Nothing repeats yet', 'Add your salary, rent or subscriptions once. MoneyMate adds them on their day.')}</div>`) +
        `<button class="btn second full-w gap" data-act="newRec">${ic('plus', 'sm')}Add a repeating item</button>`;
    }
    return topbar('Plan') + seg([['budgets', 'Budgets'], ['goals', 'Goals'], ['recurring', 'Repeating']], ui.planTab, 'planTab', 'Plan sections') + body;
  }

  /* =================== INSIGHTS =================== */
  function viewInsights() {
    const b = base(), hide = S().settings.hide, yr = ui.insMode === 'year', now = MM.today(), key = yr ? ui.insMonth.slice(0, 4) : ui.insMonth, current = now.startsWith(key);
    const prevKey = yr ? String(Number(key) - 1) : MM.addMonths(key, -1), st = MM.stats(key);
    /* Compare like with like: a month still running is compared with the same days of the month before. */
    const until = !current ? undefined : yr ? MM.clampDay(prevKey + now.slice(4, 7), Number(now.slice(8))) : MM.clampDay(prevKey, Number(now.slice(8)));
    const pv = MM.stats(prevKey, until), prevName = yr ? prevKey : MM.monthLabel(prevKey).split(' ')[0], diff = MM.roundTo(st.exp - pv.exp, b);
    const cats = Object.entries(st.byCat).map(([id, v]) => ({ id, v, c: MM.cat('expense', id), d: MM.roundTo(v - (pv.byCat[id] || 0), b), was: pv.byCat[id] || 0 })).sort((x, y) => y.v - x.v), top = cats.length ? cats[0].v : 1;
    let html = topbar('Insights') + seg([['month', 'Month'], ['year', 'Year']], ui.insMode, 'insMode', 'Period') + periodNav('ins', yr ? key : MM.monthLabel(key), current);
    html += `<div class="card"><div class="grid2">${fig('In', money(st.inc, b), 'pos')}${fig('Out', money(st.exp, b))}</div><div class="grid2" style="margin-top:16px">${fig('Saved', money(st.net, b), st.net < 0 ? 'neg' : '')}${fig('Saved from income', st.rate === null ? 'No income yet' : Math.round(st.rate * 100) + '%')}</div>${pv.exp > 0 && !hide ? `<p class="s2 muted" style="margin-top:16px">${diff === 0 ? `You spent the same as in ${prevName}${until ? ' by this day' : ''}.` : `You spent <b class="num">${money(Math.abs(diff), b)} ${diff > 0 ? 'more' : 'less'}</b> than in ${prevName}${until ? ' by this day' : ''}.`}</p>` : ''}</div>`;

    html += `<h2 class="sec">Where it went</h2><div class="list">${cats.length ? cats.map((x) => { const big = x.was > 0 && Math.abs(x.d) / x.was >= 0.1 && !hide; return `<button class="block slim" data-act="openCat" data-id="${esc(x.id)}"><span class="line">${tile(x.c.icon)}<span class="grow"><span class="t1">${esc(x.c.label)}</span><span class="t2">${Math.round((x.v / st.exp) * 100)}%${big ? ` · ${x.d > 0 ? 'up' : 'down'} ${money(Math.abs(x.d), b)}` : ''}</span></span><span class="amt num">${money(x.v, b)}</span></span><span class="bar" style="display:block"><i style="width:${((x.v / top) * 100).toFixed(1)}%"></i></span></button>`; }).join('') : empty('Nothing spent', `No spending in ${yr ? key : MM.monthLabel(key)}.`)}</div>`;

    const months = [], end = yr ? key + '-12' : ui.insMonth > MM.addMonths(thisMonth(), -6) ? thisMonth() : ui.insMonth;
    for (let i = yr ? 11 : 5; i >= 0; i--) { const m = MM.addMonths(end, -i), x = MM.stats(m), l = MM.monthLabel(m, true); months.push({ ym: m, label: yr ? l[0] : l, full: MM.monthLabel(m), inc: x.inc, exp: x.exp }); }
    if (months.some((m) => m.inc || m.exp)) html += `<h2 class="sec">In and out</h2><div class="card"><div class="key"><span><i class="dot" style="background:var(--in)"></i>In</span><span><i class="dot" style="background:var(--out)"></i>Out</span><span>Tap a month to open it</span></div>${Charts.bars(months, yr ? '' : ui.insMonth, (v) => (hide ? '' : money(v, b, { compact: true })), hide)}</div>`;

    const tr = MM.trend(yr ? 12 : 6).map((p) => ({ ...p, label: yr ? MM.monthLabel(p.ym, true)[0] : MM.monthLabel(p.ym, true), full: `${MM.monthLabel(p.ym)}${hide ? '' : ': ' + money(p.v, b)}` }));
    if (tr.length > 1) { const s = tr.find((p) => p.ym === ui.trend) || tr[tr.length - 1]; html += `<h2 class="sec">Total balance</h2><div class="card"><div class="s1 muted">${s.at === now ? 'Today' : 'End of ' + MM.monthLabel(s.ym)}</div><div class="lead">${bigMoney(s.v, b)}</div>${Charts.line(tr, s.ym, (v) => (hide ? '' : money(v, b, { compact: true })))}</div>`; }

    MM.sentPairs(key).forEach((p) => {
      const dec = (r) => (r >= 1 ? r.toFixed(2) : r.toPrecision(4)), many = p.items.length > 1;
      html += `<h2 class="sec">Sent from ${p.from} to ${p.to}</h2><div class="list"><div class="block"><div class="grid2">${fig('Sent', money(p.sent, p.from))}${fig('Received', money(p.got, p.to), 'pos')}</div><div class="grid2" style="margin-top:16px">${fig(many ? 'Average rate' : 'Rate', `1 ${p.from} = ${dec(p.rate)}`)}${fig('Fees paid', money(p.fee, p.from))}</div></div>
      ${many ? p.items.slice(0, 12).map((x) => `<button class="row" data-act="editTx" data-id="${x.t.id}"><span class="grow"><span class="t1 num">1 ${p.from} = ${dec(x.rate)}</span><span class="t2">${shortDate(x.t.date)}${x === p.best ? ' · <b class="pos">Best rate</b>' : ''}</span></span><span class="amt num">${money(x.t.amount, p.from)}</span></button>`).join('') : ''}</div>`;
    });
    const sent = MM.sentTo(key); if (sent.length) html += `<h2 class="sec">Sent to people</h2><div class="list">${sent.map((x) => `<button class="row" data-act="findSent" data-id="${esc(x.name)}">${tile('users')}<span class="grow"><span class="t1">${esc(x.name)}</span><span class="t2">${plural(x.n, 'time')}</span></span><span class="amt num">${money(x.v, base())}${Object.keys(x.got).filter((c) => c !== base()).map((c) => `<small>→ ${money(x.got[c], c)}</small>`).join('')}</span></button>`).join('')}</div>`;
    if (st.big.length) html += `<h2 class="sec">Biggest one-time expenses</h2><div class="list">${st.big.map((x) => txRow(x.t, null, true)).join('')}</div>`;
    return html;
  }

  /* =================== SETTINGS =================== */
  const sw = (on, act, label) => `<button class="switch" role="switch" aria-checked="${!!on}" aria-label="${label}" data-act="${act}"></button>`;
  const setRow = (icon, title, sub, right) => `<div class="row">${tile(icon)}<span class="grow"><span class="t1">${title}</span><span class="t2 wrap">${sub}</span></span>${right}</div>`;
  const rateText = (r) => String(Number(r.toPrecision(6)));
  /* The menu: one row for each part, and each part has its own page. */
  function viewSettings() {
    const s = S(), set = s.settings, b = set.base, used = usedCurrencies().filter((c) => c !== b);
    const item = ([id, icon, title, sub]) => `<button class="row" data-act="nav" data-id="${id}">${tile(icon)}<span class="grow"><span class="t1">${title}</span><span class="t2">${sub}</span></span>${ic('next', 'sm')}</button>`;
    const group = (...rows) => `<div class="list group">${rows.map(item).join('')}</div>`;
    return topbar('Settings', true) + group(['setMe', 'user', 'You', `${esc(set.name) || 'Add your name'} · ${b}`])
      + group(['setAcc', 'bank', 'Accounts', s.accounts.length ? plural(s.accounts.length, 'account') : 'None yet'],
        ['setFx', 'rate', 'Exchange rates', used.length ? `1 ${b} = ${rateText(MM.pairRate(used[0], b))} ${used[0]}${used.length > 1 ? `, and ${used.length - 1} more` : ''}` : `You only use ${b}`],
        ['setCats', 'grid', 'Your categories', s.cats.length ? plural(s.cats.length, 'category', 'categories') : 'None yet'])
      + group(['setLook', 'moon', 'Look', { auto: 'Same as your phone', light: 'Light', dark: 'Dark' }[set.theme] || 'Same as your phone'],
        ['setLock', 'shield', 'Privacy', set.lock ? (fingerOn() ? 'PIN and fingerprint are on' : 'PIN lock is on') : 'PIN lock is off'],
        ['setData', 'data', 'Your data', `Last backup: ${set.lastBackup ? dayLabel(set.lastBackup) : 'never'}`])
      + `<p class="s1 muted" style="text-align:center;margin-top:24px">MoneyMate ${MM.VERSION} · No internet, no ads, no tracking</p>`;
  }
  const viewSetMe = () => { const set = S().settings; return topbar('You', true) + `<div class="card"><div class="field"><label for="setName">Your name</label><input id="setName" maxlength="30" value="${esc(set.name)}" placeholder="Shown on the Home page"></div>
      <div class="field"><label for="setBase">Main currency</label><select id="setBase">${curOptions(set.base)}</select><span class="hint">Totals and charts use this.</span></div></div>`; };
  function viewSetFx() {
    const set = S().settings, used = usedCurrencies().filter((c) => c !== set.base), others = Object.keys(MM.CURRENCIES).filter((c) => c !== set.base && !used.includes(c));
    const fx = (c) => `<div class="rate"><span>1 ${set.base} =</span><input data-rate="${c}" inputmode="decimal" class="num" value="${rateText(MM.pairRate(c, set.base))}" aria-label="How many ${c} for 1 ${set.base}"><span>${c}</span></div>`;
    return topbar('Exchange rates', true) + `<div class="card">${used.map(fx).join('') || '<p class="s2 muted">Add an account in another currency to set its rate.</p>'}${others.length ? `<details><summary>Other currencies</summary>${others.map(fx).join('')}</details>` : ''}<p class="hint" ${others.length ? 'style="margin-top:0"' : ''}>${set.ratesAt ? `Last changed ${shortDate(set.ratesAt)}. ` : ''}You set these yourself. MoneyMate never goes online.</p></div>`;
  }
  const addBtn = (act, label) => `<button class="btn second full-w" style="margin-top:16px" data-act="${act}">${ic('plus')}${label}</button>`;
  const viewSetAcc = () => topbar('Accounts', true) + `<div class="list">${S().accounts.map((a) => `<button class="row" data-act="editAccount" data-id="${a.id}">${tile(accIcon(a.type))}<span class="grow"><span class="t1">${esc(a.name)}</span><span class="t2">${typeName(a.type)} · ${a.currency}</span></span>${ic('next', 'sm')}</button>`).join('') || empty('No accounts yet', 'Add the place where your money is kept.')}</div>${addBtn('newAccount', 'Add account')}`;
  const viewSetCats = () => topbar('Your categories', true) + `<div class="list">${S().cats.map((c) => `<button class="row" data-act="editCat" data-id="${c.id}">${tile(c.icon)}<span class="grow"><span class="t1">${esc(c.label)}</span><span class="t2">${c.type === 'income' ? 'Income' : 'Expense'}</span></span>${ic('next', 'sm')}</button>`).join('') || empty('None yet', 'Add one if the ready-made categories don\'t fit.')}</div>${addBtn('newCat', 'Add category')}`;
  const viewSetLook = () => topbar('Look', true) + seg([['auto', 'Auto'], ['light', 'Light'], ['dark', 'Dark']], S().settings.theme, 'theme', 'Light or dark') + '<p class="hint">Auto follows your phone.</p>';
  function viewSetLock() {
    const set = S().settings;
    return topbar('Privacy', true) + `<div class="list">${setRow('lock', 'PIN lock', 'Asks for 4 digits at the start.', sw(set.lock, 'toggleLock', 'PIN lock'))}${set.lock ? `<button class="row" data-act="changePin">${tile('key')}<span class="grow t1">Change PIN</span>${ic('next', 'sm')}</button>` : ''}${fingerState() !== 'no' ? setRow('finger', 'Fingerprint unlock', 'Or use your phone\'s lock code.', sw(set.lock && set.lock.finger, 'toggleFinger', 'Fingerprint unlock')) : ''}${setRow('eyeoff', 'Hide amounts', 'Show dots in place of money.', sw(set.hide, 'toggleHide', 'Hide amounts'))}${setRow('phone', 'Protect screen', 'No screenshots, and nothing shows in recent apps.', sw(set.secure, 'toggleSecure', 'Protect screen'))}</div>`;
  }
  const viewSetData = () => { const set = S().settings; return topbar('Your data', true) + `<div class="card"><p class="s2 muted">Everything is kept on this phone only. Last backup: <b>${set.lastBackup ? dayLabel(set.lastBackup) : 'never'}</b>.</p>
      <div class="btns gap"><button class="btn second" data-act="backupNow">${ic('download')}Back up</button><label class="btn second" style="cursor:pointer">${ic('upload')}Restore<input type="file" class="restore" accept=".json,application/json" hidden></label></div>
      <button class="btn second full-w s2" style="margin-top:8px" data-act="openReport">${ic('chart')}Save a report</button><button class="btn danger full-w s2" style="margin-top:8px" data-act="eraseAll">${ic('trash')}Erase everything</button></div>`; };

  /* =================== RENDER =================== */
  const VIEWS = { home: viewHome, activity: viewActivity, plan: viewPlan, insights: viewInsights, settings: viewSettings, account: viewAccount, people: viewPeople, person: viewPerson,
    setMe: viewSetMe, setAcc: viewSetAcc, setFx: viewSetFx, setCats: viewSetCats, setLook: viewSetLook, setLock: viewSetLock, setData: viewSetData };
  const SUB = ['settings', 'account', 'people', 'person', 'setMe', 'setAcc', 'setFx', 'setCats', 'setLook', 'setLock', 'setData'];
  function render() {
    if (!S().settings.onboarded) { showOnboarding(); return; }
    document.body.classList.remove('onb');
    const keep = window.scrollY; $('#view').innerHTML = (VIEWS[ui.tab] || viewHome)();
    $$('.nav [data-tab]').forEach((b) => (b.dataset.tab === ui.tab ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current')));
    window.scrollTo(0, keep); placeCards(); fitBoxes($('#view'));
  }
  const cardStep = (box) => box.children[1].offsetLeft - box.children[0].offsetLeft;
  function dots() { $$('.pager i').forEach((d, i) => d.classList.toggle('on', i === ui.card)); }
  /* Redrawing the page must not jump back to the first card. */
  function placeCards() { const box = $('.cards.many'); if (!box) return; ui.card = Math.min(ui.card, box.children.length - 1); box.scrollLeft = ui.card * cardStep(box); dots(); }
  /* If the chosen word doesn't fit in a half-width box, both boxes take the full width, so nothing is cut. */
  const ruler = document.createElement('canvas').getContext('2d');
  function fitBoxes(root) {
    $$('.two', root).forEach((g) => {
      g.classList.remove('stack'); const boxes = $$('select,input[placeholder]', g);
      if (boxes.some((e) => { const c = getComputedStyle(e), t = e.tagName === 'SELECT' ? (e.selectedOptions[0] || {}).text || '' : e.value || e.placeholder; ruler.font = `${c.fontWeight} ${c.fontSize} ${c.fontFamily}`; return ruler.measureText(t).width > e.clientWidth - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight) - 1; })) g.classList.add('stack');
    });
  }
  /* Pages opened on top of another page remember where they came from, so Close and the back button go one step back. */
  function go(tab, back) { if (!SUB.includes(tab)) ui.back = []; else if (!back && ui.tab !== tab) ui.back.push(ui.tab); ui.tab = tab; ui.limit = 60; render(); window.scrollTo(0, 0); }
  const leave = () => go(ui.back.pop() || 'home', true);

  /* =================== ADD OR EDIT AN ENTRY =================== */
  const catTile = (c, sel, off) => `<button type="button" class="cat" data-act="pickCat" data-id="${c.id}" aria-pressed="${c.id === sel}" ${off ? 'hidden' : ''}>${ic(c.icon)}<span>${esc(c.label)}</span></button>`;
  /* The usual ones, the ones used lately and the person's own are shown; the rest wait behind "More". */
  const catGrid = (list, sel, add, type) => {
    const used = MM.usedCats(type || 'expense'), off = list.length > 12 ? list.filter((c) => !c.main && !used.has(c.id) && c.id !== sel) : [];
    return `<div class="cats" role="group" aria-label="Category">${list.map((c) => catTile(c, sel, off.includes(c))).join('')}${off.length ? `<button type="button" class="cat" data-act="moreCats">${ic('grid')}<span>More (${off.length})</span></button>` : ''}${add ? `<button type="button" class="cat" data-act="newCatFromTx">${ic('plus')}<span>New</span></button>` : ''}<input type="hidden" name="category" value="${esc(sel)}"></div>`;
  };
  const firstCat = (type) => (type === 'income' ? 'Salary' : 'Food');
  const freqOptions = (sel, none) => (none ? `<option value="">Doesn't repeat</option>` : '') + Object.entries(MM.FREQS).map(([k, l]) => `<option value="${k}" ${k === sel ? 'selected' : ''}>${l}</option>`).join('');
  /* "Someone else" in the To list of a transfer. It is saved as Family spending, with the name, what arrived and the fee. */
  const OTHER = '@', sentNames = () => { const m = new Map(); S().transactions.filter((t) => t.toName).sort(newest).forEach((t) => { const k = t.toName.toLowerCase(); if (!m.has(k)) m.set(k, t); }); return [...m.values()].slice(0, 6); };
  const lastCur = () => { const t = sentNames()[0], a = S().accounts.find((x) => x.currency !== base()); return t ? t.toCur : a ? a.currency : base() === 'INR' ? 'BHD' : 'INR'; };
  const target = () => (draft.toAccountId === OTHER ? { currency: draft.toCur } : MM.acc(draft.toAccountId)), famCat = () => (MM.catList('expense').find((c) => c.label.toLowerCase() === 'family') || { id: 'Family' }).id;
  function openTx(o) {
    const s = S(); if (!s.accounts.length) { toast('Add an account first'); openAccount(); return; }
    const t = o.id ? s.transactions.find((x) => x.id === o.id) : null, src = t || o.copy, gave = !!(src && src.toName), type = gave ? 'transfer' : src ? src.type : o.type || 'expense';
    const accountId = src ? src.accountId : MM.acc(ui.tab === 'account' ? ui.acc : lastAccount) ? (ui.tab === 'account' ? ui.acc : lastAccount) : s.accounts[0].id;
    draft = { id: t ? t.id : null, type, accountId, toAccountId: gave ? OTHER : src && src.toAccountId ? src.toAccountId : '', toName: gave ? src.toName : '', toCur: gave ? src.toCur : lastCur(), amount: src ? src.amount : '', got: type === 'transfer' && src ? src.toAmount : '', fee: src && src.fee ? src.fee : '', rate: src && type === 'transfer' && src.amount > 0 ? src.toAmount / src.amount : null, typed: false, category: src ? src.category : firstCat(type), picked: !!src, desc: src ? src.desc : '', ...loanDraft(src, o), date: t ? t.date : MM.today(), repeat: '', touched: false };
    renderTx(); if (!t && !o.copy && !o.pay) $('#amount').focus();
  }
  const pair = () => { const a = MM.acc(draft.accountId), b = target(); return a && b ? a.currency + '>' + b.currency : ''; };
  const TYPES = [['expense', 'Expense'], ['income', 'Income'], ['transfer', 'Transfer'], ['loan', 'Lend']];
  const typeSeg = (sel) => seg(TYPES, sel, 'txType', 'Type');
  const editBtns = (id) => (id ? `<div class="btns gap"><button type="button" class="btn second" data-act="copyTx" data-id="${id}">Add again today</button><button type="button" class="btn danger" data-act="delTx" data-id="${id}">Delete</button></div>` : '');
  /* --- lend, borrow, paid back --- */
  function loanDraft(src, o) {
    const L = src && src.type === 'loan', p = L ? who(src) : o.person ? (S().people.find((x) => x.id === o.person) || {}).name || '' : '';
    return { kind: L ? (src.kind === 'repay' ? 'back' : src.kind) : o.kind || 'lend', person: p, covers: L && src.loanCur !== src.currency ? src.loanAmt : '', loanCur: L ? src.loanCur : o.cur || '', coversTyped: L && src.loanCur !== src.currency, due: '', ...(o.pay ? { amount: o.pay } : {}) };
  }
  const NOACC = (v) => /^-/.test(v), accCur = (v) => (NOACC(v) ? v.slice(1) : (MM.acc(v) || { currency: base() }).currency);
  /* The loan being paid back: the person's open amount in one currency, without the entry now being edited. */
  function loanOf(d) {
    const p = MM.findPerson(d.person || ''), x = p && MM.people(d.id).find((y) => y.p.id === p.id), open = x ? x.open : [];
    const cur = open.includes(d.loanCur) ? d.loanCur : open.includes(accCur(d.accountId)) ? accCur(d.accountId) : open[0] || ''; return { x, open, cur, left: cur ? x.by[cur] : 0 };
  }
  function renderLoan() {
    const d = draft, back = d.kind === 'back', L = loanOf(d); if (!d.accountId) d.accountId = '-' + (d.loanCur || base()); if (back) d.loanCur = L.cur;
    const c = accCur(d.accountId), names = MM.people(d.id).filter((x) => !back || x.open.length).slice(0, 8), diff = back && L.cur && L.cur !== c;
    let body = typeSeg('loan') + `<div class="gap">${seg([['lend', 'I lent'], ['borrow', 'I borrowed'], ['back', 'Paid back']], d.kind, 'loanKind', 'What happened')}</div>
      <div class="field"><label for="amount">Amount</label><div class="tagged"><input class="amount-input num" id="amount" name="amount" inputmode="decimal" placeholder="0" value="${esc(d.amount)}"><span>${c}</span></div></div>
      <div class="field"><label for="person">${back ? 'Who?' : d.kind === 'lend' ? 'Who did you lend to?' : 'Who lent it to you?'}</label><input id="person" name="person" maxlength="30" autocapitalize="words" value="${esc(d.person)}" placeholder="Name">${names.length ? `<div class="chips in" role="group" aria-label="People">${names.map((x) => `<button type="button" class="chip" data-act="pickPerson" data-id="${x.p.id}" aria-pressed="${x.p.name.toLowerCase() === d.person.trim().toLowerCase()}">${esc(x.p.name)}</button>`).join('')}</div>` : ''}<span class="hint num" id="loanHint"></span></div>`;
    if (back && L.open.length > 1) body += `<div class="field"><label for="loanCur">Which loan?</label><select id="loanCur" name="loanCur">${L.open.map((k) => `<option value="${k}" ${k === L.cur ? 'selected' : ''}>${money(Math.abs(L.x.by[k]), k, { force: true })}</option>`).join('')}</select></div>`;
    if (diff) body += `<div class="field"><label for="covers">How much of the loan it covers</label><div class="tagged"><input id="covers" name="covers" inputmode="decimal" class="num" value="${esc(d.covers)}" placeholder="0"><span>${L.cur}</span></div></div>`;
    body += `<div class="two"><div class="field"><label for="accountId">${back ? (L.left < 0 ? 'From account' : 'Into account') : d.kind === 'lend' ? 'From account' : 'Into account'}</label><select id="accountId" name="accountId">${accOptions(d.accountId)}${usedCurrencies(NOACC(d.accountId) ? c : '').map((k) => `<option value="-${k}" ${d.accountId === '-' + k ? 'selected' : ''}>None (${k})</option>`).join('')}</select></div><div class="field"><label for="date">Date</label><input id="date" name="date" type="date" max="${MM.today()}" value="${d.date}"></div></div>${NOACC(d.accountId) ? '<span class="hint">No account changes. Use None for a loan from before you had the app.</span>' : ''}`;
    const note = `<div class="field"><label for="desc">Note (optional)</label><input id="desc" name="desc" maxlength="60" value="${esc(d.desc)}" placeholder="Like: Ticket"></div>`;
    body += back || d.id ? note : `<div class="two"><div class="field"><label for="due">Return date (optional)</label><input id="due" name="due" type="date" value="${d.due}"></div>${note}</div>`;
    openSheet(d.id ? 'Edit entry' : 'New entry', form('tx', d.id, body + editBtns(d.id), d.id ? 'Save changes' : 'Save')); loanHint();
  }
  function loanHint() {
    const f = $('#layer form[data-form="tx"]'), h = $('#loanHint'); if (!h) return; draft.person = f.elements.person.value; const L = loanOf(draft), x = L.x;
    $$('.chips.in .chip', f).forEach((b) => b.setAttribute('aria-pressed', b.textContent.toLowerCase() === draft.person.trim().toLowerCase()));
    h.textContent = x && x.open.length ? x.open.map((c) => `${x.by[c] > 0 ? 'Owes you' : 'You owe'} ${money(Math.abs(x.by[c]), c)}`).join(' · ') + ' now' : draft.kind === 'back' && draft.person.trim() ? 'No open loan with this name' : ''; h.hidden = !h.textContent;
    if (f.elements.covers && !draft.coversTyped) { const v = MM.parseAmt(f.elements.amount.value); draft.covers = v > 0 ? String(MM.roundTo(MM.convert(v, accCur(draft.accountId), L.cur), L.cur)) : ''; f.elements.covers.value = draft.covers; }
  }
  function saveLoan(f) {
    sync(); const d = draft, none = NOACC(d.accountId), c = accCur(d.accountId), amount = MM.roundTo(MM.parseAmt(d.amount), c), name = d.person.trim();
    if (!(amount > 0)) return bad(f, 'amount', String(d.amount).trim() ? 'Type a number above zero, like 12.500' : 'Type the amount'); if (!name) return bad(f, 'person', 'Type the name');
    if (!MM.isDate(d.date)) return bad(f, 'date', 'Pick a date'); if (d.date > MM.today()) return bad(f, 'date', 'Pick today or an earlier date');
    const old = d.id ? S().transactions.find((x) => x.id === d.id) : null; let kind = d.kind, loanAmt = amount, loanCur = c;
    if (kind === 'back') {
      const L = loanOf(d); if (!L.cur) return bad(f, 'person', 'No open loan with this name'); loanCur = L.cur; kind = L.left > 0 ? 'back' : 'repay';
      if (loanCur !== c) { loanAmt = MM.roundTo(MM.parseAmt(d.covers), loanCur); if (!(loanAmt > 0)) return bad(f, 'covers', 'Type how much of the loan it covers'); }
      if (loanAmt > Math.abs(L.left)) return bad(f, loanCur !== c ? 'covers' : 'amount', `Only ${money(Math.abs(L.left), loanCur, { force: true })} is open`);
    }
    if (d.due && d.due < d.date) return bad(f, 'due', 'Pick a later date');
    const p = MM.person(name); if (d.due) p.due = d.due;
    const t = { id: d.id || MM.uid(), type: 'loan', kind, person: p.id, amount, currency: c, accountId: none ? '' : d.accountId, loanAmt, loanCur, category: 'Loan', desc: d.desc.trim(), date: d.date, note: old ? old.note || '' : '', created: old ? old.created : Date.now() };
    if (old) S().transactions[S().transactions.indexOf(old)] = t; else S().transactions.push(t);
    const x = MM.people().find((y) => y.p.id === p.id); if (!x.open.length) p.due = null; if (!none) lastAccount = d.accountId; endSheet();
    saved(old ? 'Changes saved' : !x.open.length ? `${p.name}: all settled` : x.open.map((k) => `${x.by[k] > 0 ? p.name + ' owes you' : 'You owe ' + p.name} ${money(Math.abs(x.by[k]), k)}`).join(', '));
  }
  function openPersonEdit(id) {
    const p = S().people.find((x) => x.id === id);
    openSheet('Name and date', form('person', id, `<div class="field"><label for="pname">Name</label><input id="pname" name="name" maxlength="30" value="${esc(p.name)}"></div><div class="field"><label for="pdue">Return date (optional)</label><input id="pdue" name="due" type="date" value="${p.due || ''}"><span class="hint">It shows on Home before the day, and as Late after it.</span></div>`, 'Save changes'));
  }
  async function savePerson(f) {
    const id = f.dataset.id, p = S().people.find((x) => x.id === id), name = f.elements.name.value.trim(), due = f.elements.due.value || null; if (!name) return bad(f, 'name', 'Type the name');
    const same = MM.findPerson(name);
    if (same && same.id !== id) { if (!(await ask({ title: `Join with ${same.name}?`, body: `You already have ${same.name}. Their loans will be put together as one person.`, ok: 'Join' }))) return; endSheet(); ui.person = same.id; withUndo('Joined', () => { MM.mergePeople(id, same.id); if (due) S().people.find((x) => x.id === same.id).due = due; }); return; }
    p.name = name; p.due = due; endSheet(); saved('Changes saved');
  }
  async function dropLoan(id) {
    const x = MM.people().find((y) => y.p.id === id), mine = x.open.some((c) => x.by[c] > 0), cs = x.open.filter((c) => (x.by[c] > 0) === mine), sum = cs.map((c) => money(Math.abs(x.by[c]), c)).join(' and ');
    if (!(await ask({ title: mine ? 'Not coming back?' : 'No need to pay?', body: mine ? `${sum} from ${x.p.name} will count as an expense today. Your account balances stay the same.` : `${sum} you owe ${x.p.name} will count as income today. Your account balances stay the same.`, ok: mine ? 'Count as expense' : 'Count as income' }))) return;
    withUndo('Settled', () => cs.forEach((c) => { const v = Math.abs(x.by[c]); S().transactions.push({ id: MM.uid(), type: 'loan', kind: mine ? 'lost' : 'letoff', person: id, amount: v, currency: c, accountId: '', loanAmt: v, loanCur: c, category: 'Loan', desc: '', date: MM.today(), note: '', created: Date.now() }); }));
  }
  function openMove() {
    const o = MM.oldLoans();
    openSheet('Move your old loans', form('move', '', `<p class="s2 muted">These will leave spending and income. Your account balances stay the same.</p><div class="list gap">${o.groups.map((g, i) => `<label class="row"><input type="checkbox" class="tick" name="g${i}" checked><span class="grow"><span class="t1">${esc(g.name)}</span><span class="t2">${plural(g.ids.length, 'entry', 'entries')}${g.before ? `, ${g.before === 'lend' ? 'lent' : 'borrowed'} before the app` : ''}</span></span><span class="amt num">${Object.entries(g.by).map(([c, v], k) => { const w = v ? `${money(Math.abs(v), c)}` : 'Settled', u = v > 0 ? 'owes you' : v < 0 ? 'you owe' : ''; return (k ? `<small>${w} ${u}</small>` : w + (u ? `<small>${u}</small>` : '')); }).join('')}</span></label>`).join('')}</div>${o.nameless ? `<span class="hint">${plural(o.nameless, 'entry has', 'entries have')} no name in the note, so ${o.nameless === 1 ? 'it stays' : 'they stay'} as before. Add the name to move ${o.nameless === 1 ? 'it' : 'them'}.</span>` : ''}`, 'Move them', `<button type="button" class="btn second full-w gap" data-act="noMove">Leave them as they are</button>`));
  }
  function saveMove(f) { const o = MM.oldLoans(), pick = o.groups.filter((g, i) => f.elements['g' + i] && f.elements['g' + i].checked); if (!pick.length) return toast('Tick at least one name'); const n = pick.reduce((t, g) => t + g.ids.length, 0); endSheet(); if (ui.tab !== 'people') go('people'); withUndo(`${plural(n, 'entry', 'entries')} moved`, () => MM.moveLoans(pick, o.cats)); }

  function renderTx() {
    if (draft.type === 'loan') { renderLoan(); return; } if (!MM.acc(draft.accountId)) draft.accountId = S().accounts[0].id;
    const d = draft, s = S(), tr = d.type === 'transfer';
    const a = MM.acc(d.accountId); if (tr && d.toAccountId !== OTHER && (!MM.acc(d.toAccountId) || d.toAccountId === d.accountId)) d.toAccountId = (s.accounts.find((x) => x.id !== d.accountId) || { id: OTHER }).id;
    if (!tr && !MM.catList(d.type).some((c) => c.id === d.category)) d.category = 'Other';
    const to = tr ? target() : null, gift = tr && d.toAccountId === OTHER, past = gift ? sentNames() : [], favs = d.id || tr ? [] : MM.favourites(d.type);
    const same = tr && to.currency === a.currency, showGot = tr && (!same || (d.rate && Math.abs(d.rate - 1) > 1e-9));
    const accField = `<div class="field"><label for="accountId">${tr ? 'From' : 'Account'}</label><select id="accountId" name="accountId">${accOptions(d.accountId)}</select></div>`;
    let body = typeSeg(d.type) +
      `<div class="field"><label for="amount">${tr ? 'Amount sent' : 'Amount'}</label><div class="tagged"><input class="amount-input num" id="amount" name="amount" inputmode="decimal" placeholder="0" value="${esc(d.amount)}"><span>${a.currency}</span></div></div>`;
    if (favs.length) body += `<div class="chips" style="margin-top:8px" role="group" aria-label="Used often">${favs.map((f, i) => `<button type="button" class="chip" data-act="useFav" data-id="${i}">${esc(f.desc)}</button>`).join('')}</div>`;
    if (tr) body += `<div class="two">${accField}<div class="field"><label for="toAccountId">To</label><select id="toAccountId" name="toAccountId">${accOptions(d.toAccountId, d.accountId)}<option value="${OTHER}" ${gift ? 'selected' : ''}>Someone else</option></select></div></div>` +
      (gift ? `<div class="field"><label for="toName">Who gets it?</label><input id="toName" name="toName" maxlength="30" autocapitalize="words" value="${esc(d.toName)}" placeholder="Like: Father">${past.length ? `<div class="chips in" role="group" aria-label="People">${past.map((x) => `<button type="button" class="chip" data-act="pickSent" data-id="${esc(x.toName)}" aria-pressed="${x.toName.toLowerCase() === d.toName.trim().toLowerCase()}">${esc(x.toName)}</button>`).join('')}</div>` : ''}<span class="hint">This counts as Family spending.</span></div><div class="field"><label for="toCur">Currency they get</label><select id="toCur" name="toCur">${curOptions(d.toCur)}</select></div>` : '') +
      (showGot ? `<div class="field"><label for="got">Amount received</label><div class="tagged"><input id="got" name="got" inputmode="decimal" class="num" value="${esc(d.got)}" placeholder="0"><span>${to.currency}</span></div><span class="hint num" id="fxHint"></span></div>` : '') +
      `<div class="two"><div class="field"><label for="fee">Fee (optional)</label><div class="tagged"><input id="fee" name="fee" inputmode="decimal" class="num" value="${esc(d.fee)}" placeholder="0"><span>${a.currency}</span></div></div><div class="field"><label for="date">Date</label><input id="date" name="date" type="date" value="${d.date}"></div></div>`;
    else body += `<div class="field"><span class="lbl">Category</span>${catGrid(MM.catList(d.type), d.category, true, d.type)}</div><div class="two">${accField}<div class="field"><label for="date">Date</label><input id="date" name="date" type="date" value="${d.date}"></div></div>`;
    const descField = `<div class="field"><label for="desc">Note (optional)</label><input id="desc" name="desc" maxlength="60" value="${esc(d.desc)}" placeholder="${gift ? 'Like: House expenses' : tr ? 'Like: Sent home' : d.type === 'income' ? 'Like: December salary' : 'Like: Lulu'}"></div>`;
    body += !d.id && !tr ? `<div class="two">${descField}<div class="field"><label for="repeat">Repeat</label><select id="repeat" name="repeat">${freqOptions(d.repeat, true)}</select></div></div>` : descField;
    body += editBtns(d.id);
    openSheet(d.id ? 'Edit entry' : 'New entry', form('tx', d.id, body, d.id ? 'Save changes' : 'Save')); fxHint();
  }
  /* Copies what is typed into the draft, so switching type or account never loses it. */
  function sync() {
    const f = $('#layer form[data-form="tx"]'); if (!f || !draft) return; draft.touched = true;
    ['amount', 'accountId', 'toAccountId', 'toName', 'toCur', 'got', 'fee', 'desc', 'date', 'category', 'repeat', 'person', 'covers', 'loanCur', 'due'].forEach((n) => { if (f.elements[n]) draft[n] = f.elements[n].value; });
  }
  function autoGot() {
    const f = $('#layer form[data-form="tx"]'); if (!f || draft.type !== 'transfer') return;
    const a = MM.acc(draft.accountId), b = target(), x = MM.parseAmt(f.elements.amount.value);
    if (f.elements.got && !draft.typed) { const r = draft.rate || MM.pairRate(b.currency, a.currency); draft.got = x > 0 ? String(MM.roundTo(x * r, b.currency)) : ''; f.elements.got.value = draft.got; }
    fxHint();
  }
  function fxHint() {
    const h = $('#fxHint'); if (!h) return; const f = h.closest('form'), a = MM.acc(draft.accountId), b = target(), x = MM.parseAmt(f.elements.amount.value), y = MM.parseAmt(f.elements.got.value);
    h.textContent = x > 0 && y > 0 ? `1 ${a.currency} = ${rateText(y / x)} ${b.currency}. Change it to what really arrived.` : `Your rate: 1 ${a.currency} = ${rateText(MM.pairRate(b.currency, a.currency))} ${b.currency}.`;
  }
  const accountChanged = (was) => { if (draft.type === 'transfer') { if (draft.toAccountId === draft.accountId) draft.toAccountId = ''; const other = S().accounts.find((x) => x.id !== draft.accountId); if (!draft.toAccountId && other) draft.toAccountId = other.id; if (pair() !== was) { draft.rate = null; draft.typed = false; } } renderTx(); autoGot(); };
  function saveTx(f) {
    if (draft.type === 'loan') return saveLoan(f);
    sync(); const d = draft, tr = d.type === 'transfer', a = MM.acc(d.accountId), amount = MM.roundTo(MM.parseAmt(d.amount), a.currency);
    if (!(amount > 0)) return bad(f, 'amount', d.amount.trim() ? 'Type a number above zero, like 12.500' : 'Type the amount');
    if (!MM.isDate(d.date)) return bad(f, 'date', 'Pick a date');
    const old = d.id ? S().transactions.find((x) => x.id === d.id) : null;
    const t = { id: d.id || MM.uid(), type: d.type, amount, currency: a.currency, accountId: a.id, category: tr ? 'Transfer' : d.category || 'Other', desc: d.desc.trim(), date: d.date, note: old ? old.note || '' : '', created: old ? old.created : Date.now() };
    if (old && old.recurringId) t.recurringId = old.recurringId;
    let tip = null;
    if (tr) {
      const b = target(); if (d.toAccountId === OTHER) { if (!d.toName.trim()) return bad(f, 'toName', 'Type who gets it'); Object.assign(t, { type: 'expense', category: old && old.toName ? old.category : famCat(), toName: d.toName.trim(), toCur: b.currency }); } else t.toAccountId = b.id;
      if (f.elements.got) { const g = MM.roundTo(MM.parseAmt(d.got), b.currency); if (!(g > 0)) return bad(f, 'got', 'Type the amount that arrived'); t.toAmount = g; } else t.toAmount = amount;
      if (String(d.fee).trim()) { const fee = MM.roundTo(MM.parseAmt(d.fee), a.currency); if (!(fee >= 0)) return bad(f, 'fee', 'Type a number, or leave it empty'); if (fee > 0) t.fee = fee; }
      const r = t.toAmount / amount, mine = MM.pairRate(b.currency, a.currency);
      if (a.currency !== b.currency && d.typed && Math.abs(r / mine - 1) > 0.002 && t.date >= MM.addDays(MM.today(), -14)) tip = { label: 'Use as my rate', fn: () => { setPair(a.currency, b.currency, r); saved(`Your rate is now 1 ${a.currency} = ${rateText(r)} ${b.currency}`); } };
    }
    if (old) S().transactions[S().transactions.indexOf(old)] = t; else S().transactions.push(t);
    let extra = 0;
    if (!old && !tr && d.repeat) { const day = Number(t.date.slice(8)), r = { id: MM.uid(), type: t.type, amount, accountId: a.id, category: t.category, desc: t.desc, day, start: t.date, freq: d.repeat, next: MM.stepDate(t.date, d.repeat, day), active: true }; t.recurringId = r.id; S().recurring.push(r); extra = MM.runRecurring(true); }
    lastAccount = a.id; endSheet();
    saved(old ? 'Changes saved' : t.date > MM.today() ? `Saved. It counts from ${shortDate(t.date)}` : extra ? `Saved, with ${plural(extra, 'more entry', 'more entries')} up to today` : `Saved ${money(amount, a.currency)}`, tip);
  }
  /* "1 from = r to": keeps the main currency fixed and moves the other one. */
  function setPair(from, to, r) { const R = S().settings.rates; if (to === base()) R[from] = MM.rateOf(to) / r; else R[to] = r * MM.rateOf(from); S().settings.ratesAt = MM.today(); }

  /* --- account --- */
  const oweSeg = (owe) => seg([['have', 'I have this'], ['owe', 'I owe this']], owe ? 'owe' : 'have', 'side', 'Have or owe') + `<input type="hidden" name="side" value="${owe ? 'owe' : 'have'}">`;
  const readSide = (f, name) => { const v = f.elements[name].value.trim(), n = v ? MM.parseAmt(v) : 0; return Number.isNaN(n) ? NaN : f.elements.side.value === 'owe' ? -Math.abs(n) : n; };
  function openAccount(id) {
    const a = id ? MM.acc(id) : null, n = a ? S().transactions.filter((t) => t.accountId === a.id || t.toAccountId === a.id).length + S().recurring.filter((r) => r.accountId === a.id).length : 0;
    openSheet(a ? 'Edit account' : 'New account', form('account', a && a.id, `<div class="field"><label for="aname">Name</label><input id="aname" name="name" maxlength="30" value="${a ? esc(a.name) : ''}" placeholder="Like: NBB current account"></div>
      <div class="two"><div class="field"><label for="atype">Type</label><select id="atype" name="type">${ACCT_TYPES.map(([k, l]) => `<option value="${k}" ${a && a.type === k ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
      <div class="field"><label for="acur">Currency</label><select id="acur" name="currency" ${n ? 'disabled' : ''}>${a && !MM.CURRENCIES[a.currency] ? `<option selected>${a.currency}</option>` : ''}${curOptions(a ? a.currency : base(), true)}</select></div></div>${n ? '<span class="hint">The currency is fixed because this account already has entries.</span>' : ''}
      <div class="field"><label for="aopen">${a ? 'Balance before your first entry' : 'Balance now'}</label><input id="aopen" name="opening" inputmode="decimal" class="num" value="${a ? Math.abs(a.opening) || '' : ''}" placeholder="0"></div><div style="margin-top:8px">${oweSeg(a && a.opening < 0)}</div>`, a ? 'Save changes' : 'Add account', a ? dangerBtn('delAccount', a.id, 'Delete account') : ''));
  }
  function saveAccount(f) {
    const v = new FormData(f), id = f.dataset.id, name = v.get('name').trim(), op = readSide(f, 'opening');
    if (!name) return bad(f, 'name', 'Give it a name'); if (Number.isNaN(op)) return bad(f, 'opening', 'Type a number, like 250.000');
    if (id) { const a = MM.acc(id); a.name = name; a.type = v.get('type'); if (v.get('currency')) a.currency = v.get('currency'); a.opening = MM.roundTo(op, a.currency); }
    else { const c = v.get('currency'), a = { id: MM.uid(), name, type: v.get('type'), currency: c, opening: MM.roundTo(op, c) }; S().accounts.push(a); lastAccount = a.id; }
    endSheet(); saved(id ? 'Changes saved' : 'Account added');
  }
  function openFix(id) {
    const a = MM.acc(id), v = MM.balances()[id];
    openSheet('Correct balance', form('fix', id, `<p class="s2 muted">MoneyMate says <b class="num">${money(v, a.currency)}</b>. If your bank or wallet shows something else, type the real amount.</p>
      <div class="field"><label for="real">Real balance now</label><div class="tagged"><input id="real" name="real" class="amount-input num" inputmode="decimal" placeholder="0"><span>${a.currency}</span></div></div><div style="margin-top:8px">${oweSeg(v < 0)}</div><span class="hint">Only the balance changes. It isn't counted as income or spending.</span>`, 'Correct it'));
    $('#real').focus();
  }
  function saveFix(f) {
    const a = MM.acc(f.dataset.id), real = f.elements.real.value.trim() ? readSide(f, 'real') : NaN; if (Number.isNaN(real)) return bad(f, 'real', 'Type the real balance, like 250.000');
    const now = MM.balances()[a.id]; endSheet(); withUndo('Balance corrected', () => { a.opening = MM.roundTo(a.opening + real - now, a.currency); });
  }
  async function deleteAccount(id) {
    const a = MM.acc(id), n = S().transactions.filter((t) => t.type !== 'loan' && (t.accountId === id || t.toAccountId === id)).length, ln = S().transactions.some((t) => t.type === 'loan' && t.accountId === id);
    if (!(await ask({ title: `Delete ${a.name}?`, body: n ? `Its ${plural(n, 'entry', 'entries')} will go too. The balances of your other accounts stay the same.${ln ? ' What people owe you stays too.' : ''}` : ln ? 'What people owe you stays.' : 'It has no entries.', ok: 'Delete', danger: true }))) return;
    endSheet(); if (ui.tab === 'account') { ui.tab = 'home'; ui.back = []; window.scrollTo(0, 0); } withUndo('Account deleted', () => MM.removeAccount(id));
  }

  /* --- own category --- */
  function openCat(id, type) {
    const c = id ? S().cats.find((x) => x.id === id) : null, t = c ? c.type : type || 'expense', icon = c ? c.icon : PICK_ICONS[0];
    openSheet(c ? 'Edit category' : 'New category', form('cat', c && c.id, `<div class="field"><label for="cname">Name</label><input id="cname" name="label" maxlength="20" value="${c ? esc(c.label) : ''}" placeholder="Like: Gym"></div>` + (c || catReturn ? '' : `<div class="field"><span class="lbl">For</span>${seg([['expense', 'Expenses'], ['income', 'Income']], t, 'catType', 'Type')}</div>`) + `<input type="hidden" name="type" value="${t}">
      <div class="field"><span class="lbl">Picture</span><div class="cats" role="group" aria-label="Picture">${PICK_ICONS.map((k) => `<button type="button" class="cat" data-act="pickCat" data-id="${k}" aria-pressed="${k === icon}" aria-label="${k}">${ic(k)}</button>`).join('')}<input type="hidden" name="category" value="${icon}"></div></div>`, c ? 'Save changes' : 'Add category', c ? dangerBtn('delCat', c.id, 'Delete category') : ''));
  }
  function saveCat(f) {
    const v = new FormData(f), label = v.get('label').trim(), type = v.get('type'), id = f.dataset.id; if (!label) return bad(f, 'label', 'Give it a name');
    if (MM.catList(type).some((c) => c.label.toLowerCase() === label.toLowerCase() && c.id !== id)) return bad(f, 'label', 'You already have this one');
    const c = id ? S().cats.find((x) => x.id === id) : { id: 'c' + MM.uid(), type }; c.label = label; c.icon = v.get('category'); if (!id) S().cats.push(c);
    if (catReturn && draft) { catReturn = false; draft.category = c.id; draft.picked = true; MM.save(); renderTx(); return; }
    endSheet(); saved(id ? 'Changes saved' : 'Category added');
  }

  /* --- budget --- */
  function openBudget(id) {
    const b = id ? S().budgets.find((x) => x.id === id) : null, used = new Set(S().budgets.map((x) => x.category)), cats = MM.catList('expense').filter((c) => !used.has(c.id) || (b && b.category === c.id));
    if (b && !cats.some((c) => c.id === b.category)) cats.unshift(MM.cat('expense', b.category));
    if (!cats.length) return toast('Every category already has a budget');
    openSheet(b ? 'Edit budget' : 'New budget', form('budget', b && b.id, `<div class="two" style="margin-top:0"><div class="field"><label for="blim">Limit for a month</label><input id="blim" name="limit" inputmode="decimal" class="num" value="${b ? b.limit : ''}" placeholder="0"></div><div class="field"><label for="bcur">Currency</label><select id="bcur" name="currency">${curPick(b && b.currency)}</select></div></div>
      <div class="field"><span class="lbl">Category</span>${catGrid(cats, b ? b.category : cats[0].id)}</div>`, b ? 'Save changes' : 'Add budget', b ? dangerBtn('delBudget', b.id, 'Delete budget') : ''));
  }
  function saveBudget(f) {
    const v = new FormData(f), limit = MM.parseAmt(v.get('limit')); if (!(limit > 0)) return bad(f, 'limit', 'Type a number above zero');
    const x = { id: f.dataset.id || MM.uid(), category: v.get('category'), limit, currency: v.get('currency') }, arr = S().budgets, i = arr.findIndex((y) => y.id === x.id); if (i >= 0) arr[i] = x; else arr.push(x);
    endSheet(); saved(i >= 0 ? 'Changes saved' : 'Budget added');
  }

  /* --- goal --- */
  function openGoal(id) {
    const g = id ? S().goals.find((x) => x.id === id) : null;
    openSheet(g ? 'Edit goal' : 'New goal', form('goal', g && g.id, `<div class="field"><label for="gname">What are you saving for?</label><input id="gname" name="name" maxlength="40" value="${g ? esc(g.name) : ''}" placeholder="Like: Trip home"></div>
      <div class="two"><div class="field"><label for="gt">You need</label><input id="gt" name="target" inputmode="decimal" class="num" value="${g ? g.target : ''}" placeholder="0"></div><div class="field"><label for="gc">Currency</label><select id="gc" name="currency">${curPick(g && g.currency)}</select></div></div>
      <div class="two"><div class="field"><label for="gs">Saved so far</label><input id="gs" name="saved" inputmode="decimal" class="num" value="${g ? g.saved || '' : ''}" placeholder="0"></div><div class="field"><label for="gd">By when (optional)</label><input id="gd" name="deadline" type="date" value="${g && g.deadline ? g.deadline : ''}"></div></div>`, g ? 'Save changes' : 'Add goal', g ? dangerBtn('delGoal', g.id, 'Delete goal') : ''));
  }
  function saveGoal(f) {
    const v = new FormData(f), name = v.get('name').trim(), target = MM.parseAmt(v.get('target')), sv = v.get('saved').trim() ? MM.parseAmt(v.get('saved')) : 0;
    if (!name) return bad(f, 'name', 'Give it a name'); if (!(target > 0)) return bad(f, 'target', 'Type a number above zero'); if (!(sv >= 0)) return bad(f, 'saved', 'Type a number, or leave it empty');
    const x = { id: f.dataset.id || MM.uid(), name, target, saved: sv, currency: v.get('currency'), deadline: v.get('deadline') || null }, arr = S().goals, i = arr.findIndex((y) => y.id === x.id); if (i >= 0) arr[i] = x; else arr.push(x);
    endSheet(); saved(i >= 0 ? 'Changes saved' : 'Goal added');
  }
  function openFund(id) {
    const g = S().goals.find((x) => x.id === id);
    openSheet(g.name, form('fund', g.id, `<p class="s2 muted num" style="margin-bottom:16px">${money(g.saved, g.currency)} saved of ${money(g.target, g.currency)}</p>${seg([['have', 'Add'], ['owe', 'Take out']], 'have', 'side', 'Add or take out')}<input type="hidden" name="side" value="have">
      <div class="field"><label for="fa">Amount</label><div class="tagged"><input class="amount-input num" id="fa" name="amount" inputmode="decimal" placeholder="0"><span>${g.currency}</span></div></div>`, 'Save')); $('#fa').focus();
  }
  function saveFund(f) {
    const g = S().goals.find((x) => x.id === f.dataset.id), n = MM.roundTo(MM.parseAmt(f.elements.amount.value), g.currency), out = f.elements.side.value === 'owe'; if (!(n > 0)) return bad(f, 'amount', 'Type a number above zero');
    if (out && n > g.saved) return bad(f, 'amount', `You have ${money(g.saved, g.currency, { force: true })} saved here`);
    const was = g.saved >= g.target; g.saved = MM.roundTo(g.saved + (out ? -n : n), g.currency); endSheet(); saved(!was && g.saved >= g.target ? 'You reached your goal!' : out ? `Took out ${money(n, g.currency)}` : `Added ${money(n, g.currency)}`);
  }

  /* --- repeating item --- */
  function openRec(id) {
    const s = S(); if (!s.accounts.length) { toast('Add an account first'); return openAccount(); }
    const r = id ? s.recurring.find((x) => x.id === id) : null, type = r ? r.type : 'expense';
    openSheet(r ? 'Edit repeating item' : 'New repeating item', form('rec', r && r.id, seg([['expense', 'Expense'], ['income', 'Income']], type, 'recType', 'Type') + `<input type="hidden" name="type" value="${type}">
      <div class="field"><label for="ra">Amount</label><input id="ra" name="amount" class="amount-input num" inputmode="decimal" value="${r ? r.amount : ''}" placeholder="0"></div>
      <div class="field"><label for="rd">Note (optional)</label><input id="rd" name="desc" maxlength="60" value="${r ? esc(r.desc) : ''}" placeholder="Like: Room rent"></div>
      <div class="two"><div class="field"><label for="rf">Repeat</label><select id="rf" name="freq">${freqOptions(r ? r.freq : 'month')}</select></div><div class="field"><label for="rn">${r ? 'Next date' : 'First date'}</label><input id="rn" name="next" type="date" value="${r ? r.next : MM.today()}"></div></div>
      <div class="field"><label for="rac">Account</label><select id="rac" name="accountId">${accOptions(r ? r.accountId : MM.acc(lastAccount) ? lastAccount : s.accounts[0].id)}</select></div>
      <div class="field"><span class="lbl">Category</span><div id="recCats">${catGrid(MM.catList(type), r ? r.category : type === 'income' ? 'Salary' : 'Bills', false, type)}</div></div>`, r ? 'Save changes' : 'Add', r ? `<div class="btns gap"><button type="button" class="btn second" data-act="pauseRec" data-id="${r.id}">${r.active ? 'Pause' : 'Start again'}</button><button type="button" class="btn danger" data-act="delRec" data-id="${r.id}">Delete</button></div>` : ''));
  }
  function saveRec(f) {
    const v = new FormData(f), acct = MM.acc(v.get('accountId')), amount = MM.roundTo(MM.parseAmt(v.get('amount')), acct.currency), next = v.get('next'); if (!(amount > 0)) return bad(f, 'amount', 'Type a number above zero'); if (!MM.isDate(next)) return bad(f, 'next', 'Pick a date');
    const old = f.dataset.id ? S().recurring.find((x) => x.id === f.dataset.id) : null, moved = !old || old.next !== next;
    if (old && moved && next < MM.today()) return bad(f, 'next', 'Pick today or a later date');
    if (!old && next < MM.addMonths(MM.ymOf(MM.today()), -24)) return bad(f, 'next', 'That is too far back. Pick a date in the last 2 years');
    const r = { id: old ? old.id : MM.uid(), type: v.get('type'), amount, accountId: acct.id, category: v.get('category'), desc: v.get('desc').trim(), day: moved ? Number(next.slice(8)) : old.day, start: old ? old.start : next, freq: v.get('freq'), next, active: old ? old.active : true };
    const before = MM.snap(), arr = S().recurring; if (old) arr[arr.indexOf(old)] = r; else arr.push(r);
    const n = MM.runRecurring(true); endSheet(); saved(n ? `Saved, and ${plural(n, 'entry', 'entries')} added up to today` : old ? 'Changes saved' : `Saved. It starts on ${shortDate(r.next)}`, n ? { label: 'Undo', fn: () => { MM.unsnap(before); toast('Put back'); } } : null);
  }

  /* =================== PIN =================== */
  /* Fingerprint or the phone's own lock code. Android does the checking and only answers yes or no (window.__mmFinger).
     fingerState: 'finger' | 'code' (a screen lock but no saved finger) | 'none' (the phone has no lock) | 'no' (not possible here). */
  let fingerId = 0, fingerCb = null, fingerQuiet = 0, fingerAgain = 0;
  const fingerState = () => bridge('fingerState') || 'no';
  const fingerOn = () => { const l = S().settings.lock, f = fingerState(); return !!(l && l.finger) && (f === 'finger' || f === 'code'); };
  function askFinger(title, cb) { fingerCb = cb; try { window.AndroidBridge.askFinger(title, ++fingerId); } catch (e) { window.__mmFinger(fingerId, false, -1); } }
  window.__mmFinger = (id, ok, code) => { if (id !== fingerId || !fingerCb) return; const cb = fingerCb; fingerCb = null; fingerQuiet = Date.now() + 1500; cb(ok === true, code); };
  /* Opens the fingerprint box by itself on the lock screen, but never again straight after the person closed it. */
  function autoFinger() { const el = lockEl(); if (el && !document.hidden && !fingerCb && Date.now() > fingerQuiet && fingerOn()) $('[data-k=finger]', el).click(); }
  const lockEl = () => $('#layer .full[data-lock]');
  const sealBehind = (on) => { ['#app', '.nav'].forEach((q) => { $(q).inert = on; }); $$('#layer > *').forEach((e) => { if (!e.dataset.lock) e.inert = on; }); };
  function pinPad(o) {
    const el = document.createElement('div'); el.className = 'full'; el.style.zIndex = o.lock ? 70 : 60; if (o.lock) el.dataset.lock = '1'; let pin = '', busy = false, tick = null;
    el.innerHTML = `<div class="in lockbox"><div class="mark">${ic('lock')}</div><h1 class="title">${esc(o.title)}</h1><p class="muted s2" role="status">${esc(o.sub || '')}</p><div class="dots" aria-hidden="true">${'<i></i>'.repeat(4)}</div>
      <div class="pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `<button type="button" data-k="${n}">${n}</button>`).join('')}<button type="button" class="plain" data-k="x" ${o.lock ? 'style="visibility:hidden"' : ''}>Cancel</button><button type="button" data-k="0">0</button><button type="button" class="plain" data-k="d" aria-label="Delete the last digit">${ic('erase')}</button></div>${o.finger && fingerOn() ? `<button type="button" class="btn second fingerbtn" data-k="finger">${ic('finger')}${fingerState() === 'finger' ? 'Use fingerprint' : 'Use phone lock'}</button>` : ''}<button type="button" class="link" data-k="forgot" hidden>Forgot your PIN?</button></div>`;
    const say = (m) => { $('[role=status]', el).textContent = m; }, dots = () => $$('.dots i', el).forEach((d, i) => d.classList.toggle('on', i < pin.length));
    const api = { close: () => { clearInterval(tick); el.remove(); if (o.lock) sealBehind(false); }, clear: (m) => { pin = ''; dots(); say(m); },
      fail: (m) => { api.clear(m); const d = $('.dots', el); d.classList.remove('shake'); void d.offsetWidth; d.classList.add('shake'); if (o.check) wait(); } };
    function wait() {
      const l = S().settings.lock; if (o.lock && l && l.fails >= 5) $('[data-k=forgot]', el).hidden = false;
      const show = () => { const s = MM.pinWait(), on = s > 0; $('.pad', el).classList.toggle('wait', on); if (on) say(`Too many wrong tries. Wait ${s >= 60 ? Math.ceil(s / 60) + ' min' : s + ' seconds'}.`); else { clearInterval(tick); tick = null; } return on; };
      clearInterval(tick); if (show()) tick = setInterval(() => { if (!show()) say('Try again now'); }, 1000);
    }
    el.addEventListener('click', async (e) => {
      const b = e.target.closest('[data-k]'); if (!b || busy) return; const k = b.dataset.k;
      if (k === 'x') return api.close();
      if (k === 'finger') {
        return askFinger(o.lock ? 'Open MoneyMate' : 'Is it you?', (ok, code) => {
          if (!el.isConnected) return; if (ok) { MM.passLock(); return o.finger(api); }
          if (o.lock && code === 5 && Date.now() - fingerAgain > 3000) { fingerAgain = Date.now(); fingerQuiet = 0; setTimeout(autoFinger, 400); return; } /* 5: Android closed the box itself, for example when the app was left */
          if (!(MM.pinWait() > 0)) say(code === 7 || code === 9 ? 'Too many tries with the finger. Type your PIN.' : 'Type your PIN, or try again');
        });
      }
      if (k === 'forgot') { if (await ask({ title: 'Forgot your PIN?', body: 'A PIN can\'t be recovered. You can erase the app, set it up again and restore your backup file. Without a backup, your records are lost.', ok: 'Erase the app', cancel: 'Keep trying', danger: true, z: 80 })) { api.close(); eraseNow(); } return; }
      if (o.check && MM.pinWait() > 0) return;
      if (k === 'd') pin = pin.slice(0, -1); else if (pin.length < 4) pin += k; dots();
      if (pin.length === 4) { busy = true; setTimeout(() => { busy = false; o.done(pin, api); }, 120); }
    });
    $('#layer').appendChild(el); if (o.check) wait(); return api;
  }
  function showLock() {
    if (!S().settings.lock || lockEl()) return; if (document.activeElement) document.activeElement.blur();
    pinPad({ title: 'Enter your PIN', sub: 'MoneyMate is locked', lock: true, check: true, finger: (a) => a.close(), done: (p, a) => (MM.checkPin(p) ? a.close() : a.fail('Wrong PIN. Try again.')) }); sealBehind(true); autoFinger();
  }
  function setupPin(after) {
    let first = null;
    pinPad({ title: 'Choose a PIN', sub: 'Type 4 digits', done: (p, a) => { if (!first) { first = p; a.clear('Type it once more'); } else if (p === first) { MM.setPin(p); a.close(); if (after) { render(); after(); } else toast('PIN lock is on'); } else { first = null; a.fail('They didn\'t match. Choose again.'); } } });
  }
  const confirmPin = (sub, then) => pinPad({ title: 'Enter your PIN', sub, check: true, finger: (a) => { a.close(); then(); }, done: (p, a) => { if (MM.checkPin(p)) { a.close(); then(); } else a.fail('Wrong PIN. Try again.'); } });

  /* =================== FIRST START =================== */
  const onbNew = () => ({ step: 1, name: '', base: 'BHD', acctName: 'Main account', type: 'bank', opening: '' });
  let onb = onbNew();
  function showOnboarding() {
    document.body.classList.add('onb'); let el = $('#layer .full[data-onb]'); if (!el) { el = document.createElement('div'); el.className = 'full'; el.dataset.onb = '1'; $('#layer').appendChild(el); }
    el.innerHTML = `<div class="in"><div class="brand"><div class="mark">${ic('wallet')}</div>MoneyMate</div><div class="steps"><i class="on"></i><i class="${onb.step > 1 ? 'on' : ''}"></i></div>` + (onb.step === 1 ? `
      <h1 class="title">All your money, in every currency</h1><p class="muted">See what you have, what you spend and what you send home. It all stays on this phone.</p>
      <form data-form="onb1" autocomplete="off" novalidate class="gap"><div class="field"><label for="on">Your name (optional)</label><input id="on" name="name" maxlength="30" value="${esc(onb.name)}"></div>
      <div class="field"><label for="ob">Main currency</label><select id="ob" name="base">${curOptions(onb.base)}</select><span class="hint">You can add accounts in other currencies later.</span></div><button class="btn full-w" style="margin-top:24px" type="submit">Continue</button>
      <label class="btn second full-w" style="margin-top:8px;cursor:pointer">I have a backup file<input type="file" class="restore" accept=".json,application/json" hidden></label></form>` : `
      <h1 class="title">Add your first account</h1><p class="muted">Where is your money today? You can add more later.</p>
      <form data-form="onb2" autocomplete="off" novalidate class="gap"><div class="field"><label for="an">Account name</label><input id="an" name="name" maxlength="30" value="${esc(onb.acctName)}"></div>
      <div class="two"><div class="field"><label for="at">Type</label><select id="at" name="type">${ACCT_TYPES.map(([k, l]) => `<option value="${k}" ${onb.type === k ? 'selected' : ''}>${l}</option>`).join('')}</select></div><div class="field"><label for="ac">Currency</label><select id="ac" name="currency">${curOptions(onb.base, true)}</select></div></div>
      <div class="field"><label for="ao">Balance now</label><input id="ao" name="opening" inputmode="decimal" class="num" value="${esc(onb.opening)}" placeholder="0"></div><div style="margin-top:8px">${oweSeg(false)}</div>
      <button class="btn full-w" style="margin-top:24px" type="submit">Start</button><button type="button" class="btn second full-w" style="margin-top:8px" data-act="onbBack">Back</button></form>`) + `</div>`; el.scrollTop = 0;
  }
  const endOnb = () => { const el = $('#layer .full[data-onb]'); if (el) el.remove(); };
  function finishOnb(f) {
    const v = new FormData(f), op = readSide(f, 'opening'); if (!v.get('name').trim()) return bad(f, 'name', 'Give it a name'); if (Number.isNaN(op)) return bad(f, 'opening', 'Type a number, like 250.000');
    const s = S(), c = v.get('currency'); s.settings.name = onb.name; s.settings.base = onb.base; s.settings.onboarded = true;
    const a = { id: MM.uid(), name: v.get('name').trim(), type: v.get('type'), currency: c, opening: MM.roundTo(op, c) }; s.accounts.push(a); lastAccount = a.id; endOnb(); ui.tab = 'home'; saved('All set. Tap + to add something'); window.scrollTo(0, 0);
  }

  /* =================== DATA =================== */
  function fingerSwitch() {
    const l = S().settings.lock; if (l && l.finger) { l.finger = false; return saved('Fingerprint unlock is off'); }
    if (fingerState() === 'none') return ask({ title: 'Your phone has no lock yet', body: 'Add a fingerprint or a screen lock in your phone\'s settings first. Then turn this on.', ok: 'OK', cancel: 'Close' });
    const go = () => { picker(); askFinger('Turn on fingerprint unlock', (ok) => { setTimeout(() => { noLockUntil = 0; }, 1500); if (ok) { S().settings.lock.finger = true; saved('Fingerprint unlock is on'); } else toast('Fingerprint unlock is still off'); }); };
    if (l) go(); else setupPin(go);
  }
  /* --- report --- */
  function openReport() {
    const s = S(), now = MM.today(), months = MM.monthsPresent().filter((m) => m <= MM.ymOf(now)), years = [...new Set(months.map((m) => m.slice(0, 4)))], act = ui.tab === 'activity', on = act && ui.actMonth !== 'all' ? ui.actMonth : MM.ymOf(now); if (!s.transactions.some((t) => t.date <= now)) return toast('Nothing to save yet');
    const opt = (v, l, sel) => `<option value="${esc(v)}" ${sel ? 'selected' : ''}>${esc(l)}</option>`;
    openSheet('Save a report', form('report', '', `<p class="s2 muted">A clean PDF with totals, accounts, categories and every entry. Good for printing or sharing.</p>
      <div class="field"><label for="rtime">Time</label><select id="rtime" name="time">${months.map((m) => opt(m, MM.monthLabel(m), m === on)).join('')}${years.map((y) => opt(y, `Year ${y}`)).join('')}${opt('', 'Everything')}</select></div>
      <div class="field"><label for="racc">Account</label><select id="racc" name="acc">${opt('', 'All accounts')}${s.accounts.map((a) => opt(a.id, a.name, act && ui.actAcc === a.id)).join('')}</select></div>
      <p class="hint">The report shows real amounts, even when they are hidden in the app. Share it only with people you trust.</p>`, 'Save PDF report', `<button type="button" class="btn second full-w gap" data-act="reportCsv">${ic('grid')}Save as a spreadsheet (CSV)</button>`));
  }
  function saveReport(f, sheet) {
    const time = f.elements.time.value, id = f.elements.acc.value, now = MM.today(), pick = S().transactions.filter((t) => t.date.startsWith(time) && t.date <= now && (!id || t.accountId === id || t.toAccountId === id));
    if (!pick.length) return toast('No entries for this choice'); const tag = time || 'all'; let pdf = '';
    if (!sheet) { try { pdf = MMReport.build(time, id); } catch (e) { return toast('The report could not be made. Try the spreadsheet.'); } }
    endSheet(); picker(); if (sheet) MM.exportCSV(pick, tag); else MM.download(`moneymate-report-${tag}.pdf`, pdf, 'application/pdf');
  }
  const picker = () => { noLockUntil = Date.now() + 120000; }; /* our own file window should not trigger the PIN lock */
  async function restoreFile(input) {
    const file = input.files && input.files[0]; if (!file) return; let obj = null, norm = null;
    try { obj = JSON.parse(await file.text()); norm = MM.normalize(obj); } catch (e) { norm = null; }
    input.value = ''; if (!norm || (!norm.accounts.length && !norm.transactions.length)) return toast('That isn\'t a MoneyMate backup file');
    ui.back = []; const lost = (Array.isArray(obj.transactions) ? obj.transactions.length : 0) - norm.transactions.length, fresh = !S().settings.onboarded;
    if (!(await ask({ title: 'Restore this backup?', z: 45, body: `It has ${plural(norm.accounts.length, 'account')} and ${plural(norm.transactions.length, 'entry', 'entries')}.${lost > 0 ? ` ${plural(lost, 'damaged entry', 'damaged entries')} will be left out.` : ''}${fresh ? '' : ' It replaces everything in the app now.'}`, ok: 'Restore', danger: !fresh }))) return;
    const lock = S().settings.lock, before = MM.snap(); norm.settings.lock = lock; norm.settings.onboarded = true; Object.assign(ui, { tab: 'home', actMonth: 'all', actAcc: 'all', actType: 'all', q: '' });
    endOnb(); const ok = MM.replaceAll(norm); applyTheme(); applySecure(); window.scrollTo(0, 0);
    if (!ok) toast('Not saved. Your phone storage is full.'); else toast('Backup restored', fresh ? null : { label: 'Undo', fn: () => { MM.unsnap(before); applyTheme(); applySecure(); toast('Put back'); } });
  }
  function eraseNow() { onb = onbNew(); Object.assign(ui, { tab: 'home', actMonth: 'all', actAcc: 'all', actType: 'all', q: '', acc: null, person: null, back: [] }); lastAccount = null; endSheet(); $('#view').innerHTML = ''; MM.reset(); applyTheme(); applySecure(); }

  /* =================== EVENTS =================== */
  const drop = (key, id, msg) => { endSheet(); withUndo(msg, () => { S()[key] = S()[key].filter((x) => x.id !== id); }); };
  const A = {
    nav: (el) => go(el.dataset.id), leave: () => leave(), goPlan: (el) => { ui.planTab = el.dataset.id; go('plan'); }, seeAll: () => { Object.assign(ui, { actMonth: 'all', actAcc: 'all', actType: 'all', q: '' }); go('activity'); },
    openCard: (el) => { const box = el.parentNode, i = [...box.children].indexOf(el); if (i !== ui.card) { box.scrollTo({ left: i * cardStep(box), behavior: 'smooth' }); return; } if (el.dataset.id) { ui.acc = el.dataset.id; go('account'); } else go('insights'); },
    openAcc: (el) => { ui.acc = el.dataset.id; go('account'); }, findSent: (el) => { Object.assign(ui, { actMonth: ui.insMode === 'year' ? 'all' : ui.insMonth, actAcc: 'all', actType: 'transfer', q: el.dataset.id }); go('activity'); }, openCat: (el) => { Object.assign(ui, { actMonth: ui.insMode === 'year' ? 'all' : ui.insMonth, actAcc: 'all', actType: ['Fees', 'Loss'].includes(el.dataset.id) ? 'all' : 'expense', q: el.dataset.id === 'Fees' ? '' : MM.cat('expense', el.dataset.id).label }); go('activity'); },
    addTx: (el) => openTx({ type: el.dataset.id }), addTxExpense: () => openTx({ type: 'expense' }), editTx: async (el) => { const t = S().transactions.find((x) => x.id === el.dataset.id); if (t.type === 'loan' && (t.kind === 'lost' || t.kind === 'letoff')) { if (await ask({ title: `${MM.LOAN[t.kind].word}: ${money(t.amount, t.currency)}`, body: `Take this back? The loan with ${who(t)} will be open again.`, ok: 'Take back' })) drop('transactions', t.id, 'Open again'); return; } openTx({ id: t.id }); },
    openPerson: (el) => { ui.person = el.dataset.id; go('person'); }, editPerson: (el) => openPersonEdit(el.dataset.id), dropLoan: (el) => dropLoan(el.dataset.id), openMove, noMove: () => { S().settings.noMove = true; endSheet(); saved('Left as they are'); },
    pickSent: (el) => { sync(); const x = sentNames().find((t) => t.toName === el.dataset.id); draft.toName = x.toName; if (draft.toCur !== x.toCur) { draft.toCur = x.toCur; draft.rate = null; draft.typed = false; } renderTx(); autoGot(); },
    moreLoan: (el) => openTx({ type: 'loan', person: el.dataset.id }), payLoan: (el) => { const x = MM.people().find((y) => y.p.id === el.dataset.id), c = x.open[0], same = accCur(MM.acc(lastAccount) ? lastAccount : S().accounts.length ? S().accounts[0].id : '-' + c) === c; openTx({ type: 'loan', kind: 'back', person: x.p.id, cur: c, pay: same ? String(Math.abs(x.by[c])) : '' }); if (!same && draft) { const a = S().accounts.find((y) => y.currency === c); draft.accountId = a ? a.id : '-' + c; draft.amount = String(Math.abs(x.by[c])); renderTx(); } },
    loanKind: (el) => { if (el.dataset.id === draft.kind) return; sync(); draft.kind = el.dataset.id; draft.coversTyped = false; renderTx(); }, pickPerson: (el) => { sync(); draft.person = S().people.find((p) => p.id === el.dataset.id).name; renderTx(); }, copyTx: (el) => openTx({ copy: S().transactions.find((t) => t.id === el.dataset.id) }), delTx: (el) => drop('transactions', el.dataset.id, 'Deleted'),
    closeSheet,
    txType: (el) => { if (el.dataset.id === draft.type) return; sync(); const from = draft.type; draft.type = el.dataset.id; if (draft.type === 'loan') { if (from === 'transfer' && draft.toAccountId === OTHER && draft.toName.trim()) draft.person = draft.toName; else if (draft.id && !draft.person) { draft.person = draft.desc; draft.desc = ''; if (from === 'income') draft.kind = 'back'; } renderTx(); return; } if (from === 'loan' && !draft.desc) draft.desc = draft.person; if (from === 'loan') draft.toAccountId = '';
      if (draft.type === 'transfer' && !draft.toAccountId && draft.id && from === 'expense' && draft.category === famCat()) { draft.toAccountId = OTHER; draft.toName = draft.desc; draft.desc = ''; } /* an old Family expense becomes "sent to" */
      if (from === 'transfer' && draft.toAccountId === OTHER) { if (!draft.desc) draft.desc = draft.toName; if (draft.type === 'expense') { draft.category = famCat(); draft.picked = true; } }
      if (draft.type !== 'transfer' && (!draft.picked || draft.category === 'Loan' || !MM.catList(draft.type).some((c) => c.id === draft.category))) draft.category = firstCat(draft.type); draft.rate = null; draft.typed = false; renderTx(); autoGot(); },
    moreCats: (el) => { $$('.cat[hidden]', el.parentNode).forEach((b) => { b.hidden = false; }); el.remove(); if (draft) draft.touched = true; },
    pickCat: (el) => { const g = el.closest('.cats'); press(g, el); $('input[name=category]', g).value = el.dataset.id; if (draft) { draft.picked = true; draft.touched = true; } },
    useFav: (el) => { const f = MM.favourites(draft.type)[Number(el.dataset.id)]; sync(); Object.assign(draft, { desc: f.desc, category: f.category, accountId: f.accountId, picked: true }); renderTx(); },
    newCat: () => openCat(), editCat: (el) => openCat(el.dataset.id), newCatFromTx: () => { sync(); catReturn = true; openCat(null, draft.type); $('#cname').focus(); }, catType: (el) => { press(el.parentNode, el); el.closest('form').elements.type.value = el.dataset.id; },
    delCat: async (el) => { const id = el.dataset.id, c = S().cats.find((x) => x.id === id), n = S().transactions.filter((t) => t.category === id).length; if (await ask({ title: `Delete ${c.label}?`, body: n ? `Its ${plural(n, 'entry', 'entries')} will move to Other.` : 'Nothing uses it.', ok: 'Delete', danger: true })) { endSheet(); withUndo('Category deleted', () => MM.removeCategory(id)); } },
    newAccount: () => openAccount(), editAccount: (el) => openAccount(el.dataset.id), delAccount: (el) => deleteAccount(el.dataset.id), fixBalance: (el) => openFix(el.dataset.id),
    side: (el) => { press(el.parentNode, el); el.closest('form').elements.side.value = el.dataset.id; },
    newBudget: () => openBudget(), editBudget: (el) => openBudget(el.dataset.id), delBudget: (el) => drop('budgets', el.dataset.id, 'Budget deleted'),
    newGoal: () => openGoal(), editGoal: (el) => openGoal(el.dataset.id), fundGoal: (el) => openFund(el.dataset.id), delGoal: (el) => drop('goals', el.dataset.id, 'Goal deleted'),
    newRec: () => openRec(), editRec: (el) => openRec(el.dataset.id), delRec: (el) => drop('recurring', el.dataset.id, 'Deleted. Past entries are kept'),
    pauseRec: (el) => { const r = S().recurring.find((x) => x.id === el.dataset.id); r.active = !r.active; if (r.active) { MM.resume(r); MM.runRecurring(true); } endSheet(); saved(r.active ? `Started again. Next: ${shortDate(r.next)}` : 'Paused'); },
    recType: (el) => { const f = el.closest('form'); if (f.elements.type.value === el.dataset.id) return; press(el.parentNode, el); f.elements.type.value = el.dataset.id; $('#recCats').innerHTML = catGrid(MM.catList(el.dataset.id), el.dataset.id === 'income' ? 'Salary' : 'Bills', false, el.dataset.id); },
    planTab: (el) => { ui.planTab = el.dataset.id; render(); window.scrollTo(0, 0); }, insMode: (el) => { ui.insMode = el.dataset.id; ui.trend = null; render(); },
    filterType: (el) => { ui.actType = el.dataset.id; press(el.parentNode, el); refreshList(); }, clearFilters: () => { Object.assign(ui, { actMonth: 'all', actAcc: 'all', actType: 'all', q: '' }); render(); }, more: () => { ui.limit += 60; render(); },
    step: (el) => { const d = Number(el.dataset.dir); if (el.dataset.scope === 'bud') ui.budMonth = MM.addMonths(ui.budMonth, d); else { ui.insMonth = MM.addMonths(ui.insMonth, ui.insMode === 'year' ? d * 12 : d); if (ui.insMonth > thisMonth()) ui.insMonth = thisMonth(); } render(); },
    pickMonth: (el) => { if (el.dataset.id > thisMonth()) return; ui.insMonth = el.dataset.id; ui.insMode = 'month'; render(); window.scrollTo(0, 0); }, pickTrend: (el) => { ui.trend = el.dataset.id; render(); },
    theme: (el) => { S().settings.theme = el.dataset.id; applyTheme(); MM.save(); }, toggleHide: () => { S().settings.hide = !S().settings.hide; MM.save(); }, toggleSecure: () => { S().settings.secure = !S().settings.secure; applySecure(); MM.save(); },
    toggleLock: () => { if (S().settings.lock) confirmPin('To turn the lock off', () => { S().settings.lock = null; saved('PIN lock is off'); }); else setupPin(); }, changePin: () => confirmPin('Then choose a new one', () => setupPin()), toggleFinger: fingerSwitch,
    openReport, reportCsv: (el) => saveReport(el.closest('form'), true), backupNow: () => { picker(); MM.backup(); if (!window.AndroidBridge) toast('Backup saved'); },
    eraseAll: async () => { if (await ask({ title: 'Erase everything?', body: 'All accounts, entries, budgets and goals on this phone will be gone for good. Make a backup first if you may need them.', ok: 'Erase', danger: true })) eraseNow(); },
    onbBack: () => { const f = $('form[data-form=onb2]'); onb.acctName = f.elements.name.value; onb.type = f.elements.type.value; onb.opening = f.elements.opening.value; onb.step = 1; showOnboarding(); },
  };
  const FORMS = { report: (f) => saveReport(f), tx: saveTx, account: saveAccount, fix: saveFix, cat: saveCat, budget: saveBudget, goal: saveGoal, fund: saveFund, rec: saveRec, person: savePerson, move: saveMove, onb1: (f) => { onb.name = f.elements.name.value.trim(); onb.base = f.elements.base.value; onb.step = 2; showOnboarding(); }, onb2: finishOnb };

  document.addEventListener('click', (e) => { const el = e.target.closest('[data-act]'); if (el && A[el.dataset.act]) { e.preventDefault(); A[el.dataset.act](el); } else if (e.target.closest('label') && $('.restore', e.target.closest('label'))) picker(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') window.__mmBack(); else if ((e.key === 'Enter' || e.key === ' ') && e.target.closest && e.target.closest('svg [data-act]')) { e.preventDefault(); const el = e.target.closest('[data-act]'); A[el.dataset.act](el); } });
  document.addEventListener('submit', (e) => { const f = e.target.closest('form[data-form]'); if (f) { e.preventDefault(); FORMS[f.dataset.form](f); } });
  document.addEventListener('input', (e) => {
    const t = e.target; if (t.id === 'q') { ui.q = t.value; refreshList(); return; }
    if (t.getAttribute('aria-invalid')) { t.removeAttribute('aria-invalid'); const m = $('.err', t.closest('.field') || t.parentNode); if (m) m.remove(); }
    if (!draft || !t.closest('form[data-form="tx"]')) return;
    draft.touched = true; if (draft.type === 'loan') { if (t.id === 'covers') { draft.coversTyped = !!t.value.trim(); draft.covers = t.value; } else if (t.id === 'amount' || t.id === 'person') loanHint(); return; }
    if (t.id === 'got') { draft.typed = !!t.value.trim(); draft.got = t.value; fxHint(); } if (t.id === 'amount') autoGot();
    if (t.id === 'desc' && !draft.picked) { const c = MM.categoryFor(draft.type, t.value), b = c && $(`#layer .cat[data-id="${CSS.escape(c)}"]`); if (b) { b.hidden = false; press(b.parentNode, b); $('input[name=category]', b.parentNode).value = c; } }
  });
  document.addEventListener('scroll', (e) => { const box = e.target; if (!box.classList || !box.classList.contains('many')) return; const n = Math.round(box.scrollLeft / cardStep(box)); if (n !== ui.card) { ui.card = n; dots(); const o = $('#owed'); if (o) o.innerHTML = owedHome(); } }, { passive: true, capture: true });
  document.addEventListener('change', (e) => {
    const t = e.target; if (t.tagName === 'SELECT' && t.closest('.two')) fitBoxes(t.closest('.two').parentNode);
    if (t.id === 'fMonth') { ui.actMonth = t.value; refreshList(); } else if (t.id === 'fAcc') { ui.actAcc = t.value; refreshList(); }
    else if (t.id === 'setName') { S().settings.name = t.value.trim(); if (!MM.save(true)) toast('Not saved. Your phone storage is full.'); } /* quiet: redrawing here would swallow the next tap */
    else if (t.id === 'setBase') { S().settings.base = t.value; MM.save(); }
    else if (t.dataset && t.dataset.rate) { const v = MM.parseAmt(t.value); if (v > 0) { S().settings.rates[t.dataset.rate] = v * MM.rateOf(base()); S().settings.ratesAt = MM.today(); toast(MM.save(true) ? 'Rate saved' : 'Not saved. Your phone storage is full.'); } else { t.value = rateText(MM.pairRate(t.dataset.rate, base())); toast('Type a number above zero'); } }
    else if (t.classList.contains('restore')) restoreFile(t);
    else if (t.id === 'atype' && !t.closest('form').dataset.id) { const b = $(`[data-act=side][data-id=${t.value === 'card' ? 'owe' : 'have'}]`, t.closest('form')); if (b) A.side(b); }
    else if (draft && t.id === 'person') { if (draft.kind === 'back') { const L = loanOf(draft), f = t.form; if (L.cur && ((L.cur !== accCur(draft.accountId)) !== !!f.elements.covers || (L.open.length > 1) !== !!f.elements.loanCur)) { sync(); renderTx(); } } } /* redraw only when the form must change, or the next tap is lost */
    else if (draft && (t.id === 'accountId' || t.id === 'toAccountId' || t.id === 'toCur' || t.id === 'loanCur')) { if (draft.type === 'loan') { sync(); draft.coversTyped = false; renderTx(); return; } const was = pair(); sync(); accountChanged(was); }
  });

  /* ---------- light or dark, and the Android side ---------- */
  const night = window.matchMedia('(prefers-color-scheme: dark)'); let phoneDark = null;
  /* Android refuses a call with even one extra (empty) value, so pass on exactly what was given. */
  const bridge = (fn, ...v) => { try { if (window.AndroidBridge && AndroidBridge[fn]) return AndroidBridge[fn](...v); } catch (e) { /* older app shell */ } };
  function applyTheme() {
    const t = S().settings.theme; if (phoneDark === null) { let d; try { d = window.AndroidBridge && AndroidBridge.isDark ? AndroidBridge.isDark() : undefined; } catch (e) { d = undefined; } if (typeof d === 'boolean') phoneDark = d; }
    const dark = t === 'dark' || (t === 'auto' && (phoneDark === null ? night.matches : phoneDark)); document.documentElement.dataset.theme = dark ? 'dark' : 'light'; bridge('setTheme', dark); $('meta[name=theme-color]').content = dark ? '#0a1416' : '#f1f5f4';
  }
  function applySecure() { bridge('setSecure', !!S().settings.secure); }
  night.addEventListener('change', applyTheme);
  window.__mmDark = (d) => { phoneDark = !!d; applyTheme(); };
  window.__mmSaved = (name, ok) => { if (!ok) { toast('Not saved. Nothing was written.'); return; } if (/^moneymate-backup/.test(name)) MM.markBackup(); toast(/^moneymate-backup/.test(name) ? 'Backup saved' : /\.pdf$/.test(name) ? 'Report saved. Open it from your Files app.' : 'File saved'); };
  /* Android back button. false = nothing left to close, so the app may leave. */
  window.__mmBack = function () {
    const dlg = $$('#layer > .dialog').pop(); if (dlg) { dlg.click(); return true; }
    if (lockEl()) return false;
    const pad = $('#layer > .full:not([data-onb])'); if (pad) { $('[data-k=x]', pad).click(); return true; }
    if ($('#layer > [data-sheet]')) { closeSheet(); return true; }
    if ($('#layer .full[data-onb]')) { if (onb.step > 1) { A.onbBack(); return true; } return false; }
    if (SUB.includes(ui.tab)) { leave(); return true; }
    if (ui.tab !== 'home') { go('home'); return true; }
    return false;
  };
  /* Coming back to the app: add what fell due, and move to the new day or month if it changed. */
  function wake() {
    const n = MM.runRecurring(), now = MM.today(); if (now === day) return;
    if (ui.budMonth === MM.ymOf(day)) ui.budMonth = MM.ymOf(now); if (ui.insMonth === MM.ymOf(day)) ui.insMonth = MM.ymOf(now); day = now; if (!n) render();
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { if (Date.now() > noLockUntil) showLock(); } else { if (noLockUntil && Date.now() > noLockUntil) showLock(); noLockUntil = 0; if (S().settings.onboarded) wake(); autoFinger(); }
  });
  let wide = window.innerWidth; window.addEventListener('resize', () => { if (window.innerWidth !== wide) { wide = window.innerWidth; if (ui.tab === 'insights') render(); } });

  /* ---------- start ---------- */
  MM.load(); applyTheme(); applySecure(); MM.onChange(render);
  if (S().settings.onboarded && !MM.runRecurring()) render(); else if (!S().settings.onboarded) render();
  if (S().settings.lock) showLock(); if (MM.loadNote) ask({ title: 'Please check your data', body: MM.loadNote, ok: 'OK', cancel: 'Close' }); else if (MM.lastError) toast('Your phone storage is full. Make a backup now.');
})();
