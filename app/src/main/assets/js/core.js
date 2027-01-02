'use strict';
/* MoneyMate core: data store, money/FX helpers, migration, recurring engine, export. No UI here. */
const MM = (function () {
  const KEY = 'moneymate.v2', OLD_KEY = 'moneymate.v1', PREV_KEY = 'moneymate.v2.prev', PREV_DAY = 'moneymate.v2.prevDay', BAD_KEY = 'moneymate.v2.damaged', VERSION = '3.7.0';

  /* usd = units of currency per 1 USD. Defaults are approximate and editable in Settings. */
  const CURRENCIES = {
    BHD: { name: 'Bahraini Dinar', dec: 3, usd: 0.376 },
    INR: { name: 'Indian Rupee', dec: 2, usd: 90.24 },
    USD: { name: 'US Dollar', dec: 2, usd: 1 },
    SAR: { name: 'Saudi Riyal', dec: 2, usd: 3.75 },
    AED: { name: 'UAE Dirham', dec: 2, usd: 3.6725 },
    OMR: { name: 'Omani Rial', dec: 3, usd: 0.3845 },
    KWD: { name: 'Kuwaiti Dinar', dec: 3, usd: 0.307 },
    QAR: { name: 'Qatari Riyal', dec: 2, usd: 3.64 },
    EUR: { name: 'Euro', dec: 2, usd: 0.86 },
    GBP: { name: 'British Pound', dec: 2, usd: 0.76 },
    PKR: { name: 'Pakistani Rupee', dec: 2, usd: 280 },
  };

  /* id, label, icon, 1 = always shown. The rest stay behind "More" until they are used. */
  const CATS = {
    expense: [
      ['Food', 'Dining', 'food', 1], ['Groceries', 'Groceries', 'cart', 1], ['Transport', 'Transport', 'car', 1], ['Fuel', 'Fuel', 'fuel', 1],
      ['Shopping', 'Shopping', 'bag', 1], ['Bills', 'Bills', 'receipt', 1], ['Phone', 'Phone', 'phone', 1], ['Housing', 'Housing', 'home', 1],
      ['Family', 'Family', 'users', 1], ['Health', 'Health', 'heart', 1], ['Clothes', 'Clothes', 'shirt'], ['Care', 'Self care', 'scissors'],
      ['HomeItems', 'Home items', 'sofa'], ['Entertainment', 'Leisure', 'play'], ['Fitness', 'Fitness', 'gym'], ['Travel', 'Travel', 'plane'],
      ['Subscriptions', 'Monthly plans', 'repeat'], ['Education', 'Education', 'book'], ['GiftsOut', 'Gifts', 'gift'], ['Charity', 'Charity', 'charity'],
      ['Insurance', 'Insurance', 'umbrella'], ['EMI', 'EMI', 'calendar'], ['Documents', 'Documents', 'passport'], ['Fees', 'Bank fees', 'bank'], ['Other', 'Other', 'dots', 1],
    ],
    income: [
      ['Salary', 'Salary', 'briefcase', 1], ['Overtime', 'Overtime', 'clock', 1], ['Bonus', 'Bonus', 'star', 1], ['SideWork', 'Side work', 'laptop', 1], ['Business', 'Business', 'store'],
      ['Investments', 'Investments', 'trend'], ['Interest', 'Interest', 'percent'], ['RentIn', 'Rent', 'key'], ['Refund', 'Refund', 'undo', 1], ['Sold', 'Sold items', 'tag'], ['Gifts', 'Gifts', 'gift', 1], ['Other', 'Other', 'dots', 1],
    ],
  };
  /* Built-in categories first, then the person's own ones, and "Other" always last. */
  function catList(type) {
    const k = type === 'income' ? 'income' : 'expense';
    const own = state ? state.cats.filter((c) => c.type === k).map((c) => ({ id: c.id, label: c.label, icon: c.icon, own: true, main: true })) : [];
    const mine = new Set(own.map((c) => c.label.toLowerCase())), all = CATS[k].filter(([id, label]) => id === 'Other' || !mine.has(label.toLowerCase())).map(([id, label, icon, main]) => ({ id, label, icon, main: !!main })); /* the person's own one wins over a ready-made one with the same name */
    return [...all.slice(0, -1), ...own, all[all.length - 1]];
  }
  function cat(type, id) {
    if (type === 'transfer') return { id: 'Transfer', label: 'Transfer', icon: 'swap' };
    if (type === 'loan') return { id: 'Loan', label: 'Loan', icon: 'loan' };
    if (id === 'Loss') return { id: 'Loss', label: 'Loans not paid back', icon: 'loan' };
    const b = CATS[type === 'income' ? 'income' : 'expense'].find((c) => c[0] === id); if (b) return { id, label: b[1], icon: b[2] };
    return catList(type).find((c) => c.id === id) || { id, label: id || 'Other', icon: 'dots' };
  }

  /* ---------- state ---------- */
  let state = null;
  const listeners = [];
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

  function defaultRates() { const r = {}; for (const k in CURRENCIES) r[k] = CURRENCIES[k].usd; return r; }
  function blank() {
    return {
      v: 2,
      settings: { base: 'BHD', theme: 'auto', hide: false, secure: false, lock: null, name: '', onboarded: false, lastBackup: null, ratesAt: null, rates: defaultRates() },
      accounts: [], transactions: [], budgets: [], goals: [], recurring: [], cats: [], people: [],
    };
  }

  /* ---------- dates (local time, never UTC: Bahrain is UTC+3 so toISOString() is wrong near midnight) ---------- */
  const pad = (n) => String(n).padStart(2, '0');
  const dstr = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const today = () => dstr(new Date());
  const ymOf = (s) => s.slice(0, 7);
  const addMonths = (ym, k) => { const [y, m] = ym.split('-').map(Number); const d = new Date(y, m - 1 + k, 1); return d.getFullYear() + '-' + pad(d.getMonth() + 1); };
  const daysIn = (ym) => { const [y, m] = ym.split('-').map(Number); return new Date(y, m, 0).getDate(); };
  const addDays = (s, k) => { const d = parseD(s); d.setDate(d.getDate() + k); return dstr(d); };
  const parseD = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const monthLabel = (ym, short) => parseD(ym + '-01').toLocaleDateString('en-GB', short ? { month: 'short' } : { month: 'long', year: 'numeric' }).slice(0, short ? 3 : 40);

  /* ---------- FX + formatting ---------- */
  const decOf = (c) => (CURRENCIES[c] ? CURRENCIES[c].dec : 2);
  const rateOf = (c) => (state.settings.rates[c] > 0 ? state.settings.rates[c] : (CURRENCIES[c] ? CURRENCIES[c].usd : 1));
  const convert = (a, from, to) => (from === to ? a : (a / rateOf(from)) * rateOf(to));
  /* "1 base = X cur" for display */
  const pairRate = (cur, base) => rateOf(cur) / rateOf(base || state.settings.base);
  /* Rounds first, so tiny leftovers never show as "-0.000". The minus sign is always the real one (−). */
  function fmt(n, c, o) {
    o = o || {};
    if (state.settings.hide && !o.force) return (c || '') + ' ••••';
    const d = decOf(c), p = Math.pow(10, d); n = Math.round((Number.isFinite(+n) ? +n : 0) * p) / p;
    const sign = n < 0 ? '−' : o.sign && n > 0 ? '+' : '', v = Math.abs(n), loc = c === 'INR' ? 'en-IN' : 'en-US';
    try {
      const f = o.compact ? { minimumFractionDigits: 0, maximumFractionDigits: 1, notation: 'compact' } : { minimumFractionDigits: d, maximumFractionDigits: d };
      return sign + new Intl.NumberFormat(loc, { style: 'currency', currency: c, ...f }).format(v);
    } catch (e) { return sign + c + ' ' + v.toFixed(d); }
  }
  const roundTo = (n, c) => { const p = Math.pow(10, decOf(c)); const r = Math.round((n + Number.EPSILON) * p) / p; return r === 0 ? 0 : r; };
  /* Strict reading of a typed amount. "1,73,250.50" and "1,500" are grouped, "12,5" is a decimal comma, "1.2.3" is refused. */
  function parseAmt(v) {
    let t = String(v == null ? '' : v).replace(/[\s\u00a0₹]/g, '').replace(/[٠-٩]/g, (x) => '٠١٢٣٤٥٦٧٨٩'.indexOf(x)).replace('٫', '.').replace(/٬/g, ',').replace('−', '-');
    if (/^-?\d{1,3}(,\d{2,3})*,\d{3}(\.\d*)?$/.test(t)) t = t.replace(/,/g, '');
    else if (/^-?\d*,\d{1,3}$/.test(t)) t = t.replace(',', '.');
    return /^-?(\d+\.?\d*|\.\d+)$/.test(t) && Math.abs(+t) < 1e12 ? +t : NaN;
  }

  /* ---------- persistence ---------- */
  let lastError = null, loadNote = null;
  /* Returns false when the phone refused to store the data, so the screen never says "saved" by mistake. */
  function save(quiet) {
    if (state.people.length) { const used = new Set(state.transactions.map((t) => t.person)); state.people = state.people.filter((p) => used.has(p.id)); } /* a person with no loans left goes away */
    try { localStorage.setItem(KEY, JSON.stringify(state)); lastError = null; }
    catch (e) {
      try { localStorage.removeItem(PREV_KEY); localStorage.removeItem(PREV_DAY); localStorage.setItem(KEY, JSON.stringify(state)); lastError = null; } /* free the safety copy, try once more */
      catch (e2) { lastError = e2; }
    }
    if (!quiet) listeners.forEach((f) => f());
    return !lastError;
  }
  const onChange = (f) => listeners.push(f);

  /* ---------- migration / validation ---------- */
  const num = (x, d) => (Number.isFinite(+x) ? +x : d || 0);
  const isCur = (c) => typeof c === 'string' && /^[A-Z]{3}$/.test(c);

  const isDate = (d) => typeof d === 'string' && /^\d{4}-\d\d-\d\d$/.test(d) && dstr(parseD(d)) === d;
  const isYm = (m) => typeof m === 'string' && /^\d{4}-(0[1-9]|1[0-2])$/.test(m);
  const sid = (x) => String(x == null ? '' : x).replace(/[^\w.-]/g, '_').slice(0, 60);
  const str = (x, n) => String(x == null ? '' : x).slice(0, n || 80);
  const FREQS = { week: 'Every week', month: 'Every month', quarter: 'Every 3 months', half: 'Every 6 months', year: 'Every year' };
  const STEP = { month: 1, quarter: 3, half: 6, year: 12 };

  /* Loans. acct = effect on the account, owe = effect on what the person owes you (minus = you owe them).
     lost and letoff move no money: only then does a loan become a real expense or income. */
  const LOAN = { lend: { acct: -1, owe: 1, word: 'Lent' }, borrow: { acct: 1, owe: -1, word: 'Borrowed' }, back: { acct: 1, owe: -1, word: 'Paid you back' }, repay: { acct: -1, owe: 1, word: 'You paid back' }, lost: { acct: 0, owe: -1, word: 'Not paid back' }, letoff: { acct: 0, owe: 1, word: 'No need to pay' } };

  /* Checks every record, so one damaged line can never stop the app from opening. */
  function normalize(o) {
    if (!o || typeof o !== 'object') return null;
    if (o.v === 2) {
      const s = blank(), os = o.settings && typeof o.settings === 'object' ? o.settings : {}, list = (k) => (Array.isArray(o[k]) ? o[k].filter((x) => x && typeof x === 'object') : []);
      const S = s.settings;
      if (CURRENCIES[os.base]) S.base = os.base;
      if (['auto', 'dark', 'light'].includes(os.theme)) S.theme = os.theme;
      S.noMove = !!os.noMove; S.hide = !!os.hide; S.secure = !!os.secure; S.onboarded = !!os.onboarded; S.name = str(os.name, 30);
      S.lastBackup = isDate(os.lastBackup) ? os.lastBackup : null; S.ratesAt = isDate(os.ratesAt) ? os.ratesAt : null;
      if (os.lock && typeof os.lock.salt === 'string' && typeof os.lock.hash === 'string') S.lock = { salt: os.lock.salt, hash: os.lock.hash, fails: Math.max(0, num(os.lock.fails)), until: Math.max(0, num(os.lock.until)), finger: os.lock.finger === true };
      for (const c in (os.rates || {})) if (isCur(c) && num(os.rates[c]) > 0) S.rates[c] = num(os.rates[c]);
      s.cats = list('cats').filter((c) => c.id && c.label).map((c) => ({ id: sid(c.id), type: c.type === 'income' ? 'income' : 'expense', label: str(c.label, 20), icon: sid(c.icon) || 'dots' }));
      s.accounts = list('accounts').filter((a) => a.id && isCur(a.currency)).map((a) => ({ id: sid(a.id), name: str(a.name, 30) || 'Account', type: sid(a.type) || 'bank', currency: a.currency, opening: num(a.opening) }));
      const cur = {}; s.accounts.forEach((a) => { cur[a.id] = a.currency; });
      s.people = list('people').filter((p) => p.id && String(p.name || '').trim()).map((p) => ({ id: sid(p.id), name: str(p.name, 30).trim(), due: isDate(p.due) ? p.due : null }));
      const known = new Set(s.people.map((p) => p.id));
      s.transactions = list('transactions').filter((t) => t.id && num(t.amount) > 0 && isDate(t.date) && (t.type === 'loan' ? known.has(sid(t.person)) && LOAN[t.kind] && isCur(t.currency) : cur[sid(t.accountId)])).map((t) => {
        if (t.type === 'loan') { const a = sid(t.accountId); return { id: sid(t.id), type: 'loan', kind: t.kind, person: sid(t.person), amount: num(t.amount), currency: t.currency, accountId: cur[a] ? a : '', loanAmt: num(t.loanAmt) > 0 ? num(t.loanAmt) : num(t.amount), loanCur: isCur(t.loanCur) ? t.loanCur : t.currency, category: 'Loan', desc: str(t.desc, 60), date: t.date, note: str(t.note, 200), created: num(t.created) }; }
        const type = ['income', 'transfer'].includes(t.type) ? t.type : 'expense', acct = sid(t.accountId);
        const r = { id: sid(t.id), type, amount: num(t.amount), currency: isCur(t.currency) ? t.currency : cur[acct], accountId: acct, category: type === 'transfer' ? 'Transfer' : str(t.category, 60) || 'Other', desc: str(t.desc, 60), date: t.date, note: str(t.note, 200), created: num(t.created) };
        if (type === 'transfer') { r.toAccountId = sid(t.toAccountId); r.toAmount = num(t.toAmount, r.amount); if (num(t.fee) > 0) r.fee = num(t.fee); }
        /* Money sent straight to another person: an expense that also remembers who got it, what arrived and the fee. */
        if (type === 'expense' && str(t.toName, 30).trim()) { r.toName = str(t.toName, 30).trim(); r.toCur = isCur(t.toCur) ? t.toCur : r.currency; r.toAmount = num(t.toAmount) > 0 ? num(t.toAmount) : r.amount; if (num(t.fee) > 0) r.fee = num(t.fee); }
        if (t.recurringId) r.recurringId = sid(t.recurringId);
        return r;
      });
      s.budgets = list('budgets').filter((b) => b.id && b.category && num(b.limit) > 0).map((b) => ({ id: sid(b.id), category: str(b.category, 60), limit: num(b.limit), currency: isCur(b.currency) ? b.currency : S.base }));
      s.goals = list('goals').filter((g) => g.id && num(g.target) > 0).map((g) => ({ id: sid(g.id), name: str(g.name, 40) || 'Goal', target: num(g.target), saved: Math.max(0, num(g.saved)), currency: isCur(g.currency) ? g.currency : S.base, deadline: isDate(g.deadline) ? g.deadline : null }));
      s.recurring = list('recurring').filter((r) => r.id && num(r.amount) > 0 && (isDate(r.next) || isDate(r.start))).map((r) => {
        const start = isDate(r.start) ? r.start : r.next, day = Math.min(31, Math.max(1, Math.round(num(r.day)) || Number(start.slice(8))));
        const x = { id: sid(r.id), type: r.type === 'income' ? 'income' : 'expense', amount: num(r.amount), accountId: sid(r.accountId), category: str(r.category, 60) || 'Other', desc: str(r.desc, 60), day, start, freq: FREQS[r.freq] ? r.freq : 'month', active: r.active !== false };
        x.next = isDate(r.next) ? r.next : firstNext(start, day, r.last); return x;
      });
      return s;
    }
    if (Array.isArray(o.transactions) && Array.isArray(o.budgets) && Array.isArray(o.goals)) return migrateV1(o);
    return null;
  }
  /* Version 2 kept "last month recorded"; version 3 keeps the exact next date. */
  function firstNext(start, day, last) {
    let m = isYm(last) ? addMonths(last, 1) : ymOf(start), d = clampDay(m, day);
    while (d < start) { m = addMonths(m, 1); d = clampDay(m, day); }
    return d;
  }

  function migrateV1(o) {
    const s = blank();
    const inrPerBhd = num(o.rate, 240) > 0 ? num(o.rate, 240) : 240;
    s.settings.rates.INR = inrPerBhd * s.settings.rates.BHD;
    s.settings.base = o.currency === 'INR' ? 'INR' : 'BHD';
    const used = new Set();
    o.transactions.forEach((t) => t && used.add(t.currency === 'INR' ? 'INR' : 'BHD'));
    o.budgets.forEach((b) => b && used.add(b.currency === 'INR' ? 'INR' : 'BHD'));
    if (!used.size) return s; /* nothing to import: treat as a fresh install */
    const accByCur = {};
    ['BHD', 'INR'].filter((c) => used.has(c)).forEach((c) => {
      const a = { id: uid(), name: c === 'BHD' ? 'Main account' : 'India account', type: c === 'BHD' ? 'bank' : 'savings', currency: c, opening: 0 };
      accByCur[c] = a; s.accounts.push(a);
    });
    s.transactions = o.transactions.filter((t) => t && num(t.amount) > 0 && isDate(t.date)).map((t) => {
      const c = t.currency === 'INR' ? 'INR' : 'BHD';
      return { id: sid(t.id || uid()), type: t.type === 'income' ? 'income' : 'expense', amount: num(t.amount), currency: c, accountId: accByCur[c].id, category: str(t.category, 60) || 'Other', desc: str(t.description, 60), date: t.date, note: '', created: num(t.created, Date.now()) };
    });
    s.budgets = o.budgets.filter((b) => b && num(b.limit) > 0).map((b) => ({ id: sid(b.id || uid()), category: str(b.category, 60) || 'Other', limit: num(b.limit), currency: b.currency === 'INR' ? 'INR' : 'BHD' }));
    s.goals = o.goals.filter((g) => g && num(g.target) > 0).map((g) => ({ id: sid(g.id || uid()), name: str(g.name, 40) || 'Goal', target: num(g.target), saved: num(g.saved), currency: g.currency === 'INR' ? 'INR' : 'BHD', deadline: null }));
    s.settings.onboarded = true;
    return s;
  }

  const get = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const put = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); return true; } catch (e) { return false; } };
  const read = (raw) => { try { return normalize(JSON.parse(raw)); } catch (e) { return null; } };
  function load() {
    const raw = get(KEY); let s = raw ? read(raw) : null; loadNote = null;
    if (raw && !s) { /* damaged file: keep it, then open yesterday's safety copy */
      put(BAD_KEY, raw); s = read(get(PREV_KEY));
      loadNote = s ? 'Your data file was damaged, so MoneyMate opened its safety copy from ' + (get(PREV_DAY) || 'an earlier day') + '. Please check your latest entries.' : 'Your data file was damaged and could not be opened. If you have a backup file, restore it in Settings.';
    } else if (raw && raw.length < 1500000 && get(PREV_DAY) !== today() && s.accounts.length) { if (put(PREV_KEY, raw)) put(PREV_DAY, today()); }
    if (!s) s = read(get(OLD_KEY));
    state = s || blank();
    return state;
  }
  function replaceAll(o) { const s = normalize(o); if (!s) return false; state = s; runRecurring(true); return save(); }
  function reset() { state = blank(); [OLD_KEY, PREV_KEY, PREV_DAY, BAD_KEY].forEach((k) => put(k, null)); return save(); }
  /* One-step undo: take a copy before a delete, put it back if asked. */
  const snap = () => JSON.stringify(state);
  const unsnap = (t) => { state = JSON.parse(t); return save(); };

  /* ---------- queries ---------- */
  const acc = (id) => state.accounts.find((a) => a.id === id);
  /* Entries dated after today are "upcoming": listed, but not counted in balances or totals until their day comes. */
  const isDone = (t, at) => t.date <= (at || today());
  function balances(at) {
    at = at || today(); const b = {}; state.accounts.forEach((a) => (b[a.id] = num(a.opening)));
    state.transactions.forEach((t) => {
      if (!isDone(t, at)) return;
      if (t.type === 'loan') { if (t.accountId in b) b[t.accountId] += LOAN[t.kind].acct * t.amount; return; }
      if (t.accountId in b) b[t.accountId] += t.type === 'income' ? t.amount : -(t.amount + num(t.fee));
      if (t.type === 'transfer' && t.toAccountId in b) b[t.toAccountId] += num(t.toAmount, t.amount);
    });
    state.accounts.forEach((a) => { b[a.id] = roundTo(b[a.id], a.currency); });
    return b;
  }
  function netWorth(at) {
    const b = balances(at); let total = 0; const byCur = {};
    state.accounts.forEach((a) => { const v = convert(b[a.id], a.currency, state.settings.base); total += v; byCur[a.currency] = (byCur[a.currency] || 0) + b[a.id]; });
    return { total, byCur, balances: b };
  }
  /* prefix = "2026-12" for a month or "2026" for a year. until = count only up to this date. */
  function stats(prefix, until) {
    const base = state.settings.base, end = until && until < today() ? until : today(); let inc = 0, exp = 0; const byCat = {}, big = [];
    const add = (c, v) => { exp += v; byCat[c] = (byCat[c] || 0) + v; };
    state.transactions.forEach((t) => {
      if (!t.date.startsWith(prefix) || t.date > end) return;
      if (t.fee > 0) add('Fees', convert(t.fee, t.currency, base)); if (t.type === 'transfer') return;
      const v = convert(t.amount, t.currency, base);
      if (t.type === 'loan') { if (t.kind === 'lost') add('Loss', v); else if (t.kind === 'letoff') inc += v; return; }
      if (t.type === 'income') inc += v; else { add(t.category, v); if (!t.recurringId) big.push({ t, v }); }
    });
    big.sort((a, b) => b.v - a.v);
    return { inc, exp, net: inc - exp, rate: inc > 0 ? (inc - exp) / inc : null, byCat, big: big.slice(0, 5) };
  }
  function spentInCategory(category, ym, cur) {
    const now = today();
    return state.transactions.reduce((s, t) => {
      if (ymOf(t.date) !== ym || t.date > now) return s;
      if (category === 'Fees' && t.fee > 0) s += convert(t.fee, t.currency, cur);
      return t.type === 'expense' && t.category === category ? s + convert(t.amount, t.currency, cur) : s;
    }, 0);
  }
  /* Money moved between two currencies: totals, real average rate (fees included) and every transfer, newest first. */
  function sentPairs(prefix) {
    const m = {}, now = today();
    state.transactions.forEach((t) => {
      if ((t.type !== 'transfer' && !t.toName) || !t.date.startsWith(prefix) || t.date > now) return;
      const a = acc(t.accountId), b = t.toName ? { currency: t.toCur } : acc(t.toAccountId); if (!a || !b || a.currency === b.currency || !(num(t.toAmount) > 0)) return;
      const k = a.currency + '>' + b.currency, p = m[k] || (m[k] = { from: a.currency, to: b.currency, sent: 0, got: 0, fee: 0, items: [] });
      p.sent += t.amount; p.got += num(t.toAmount); p.fee += num(t.fee); p.items.push({ t, rate: num(t.toAmount) / t.amount });
    });
    return Object.values(m).map((p) => { p.items.sort((x, y) => y.t.date.localeCompare(x.t.date)); p.rate = p.got / p.sent; p.best = p.items.reduce((x, y) => (y.rate > x.rate ? y : x)); return p; }).sort((x, y) => y.items.length - x.items.length);
  }
  /* People the money was sent to, the biggest total first. */
  function sentTo(prefix) {
    const m = {}, now = today(), b = state.settings.base;
    state.transactions.forEach((t) => { if (!t.toName || !t.date.startsWith(prefix) || t.date > now) return; const k = t.toName.toLowerCase(), x = m[k] || (m[k] = { name: t.toName, n: 0, v: 0, got: {}, last: '' }); x.n++; x.v += convert(t.amount, t.currency, b); x.got[t.toCur] = (x.got[t.toCur] || 0) + t.toAmount; if (t.date >= x.last) { x.last = t.date; x.name = t.toName; } });
    return Object.values(m).sort((x, y) => y.v - x.v);
  }
  function monthsPresent() {
    const s = new Set(state.transactions.map((t) => ymOf(t.date))); s.add(ymOf(today()));
    return [...s].sort().reverse();
  }
  /* Total balance at the end of each month (today for the current one), starting from the first entry. */
  function trend(count) {
    const now = today(), first = state.transactions.reduce((m, t) => (t.date < m ? t.date : m), now), out = [];
    for (let i = count - 1; i >= 0; i--) { const ym = addMonths(ymOf(now), -i); if (ym < ymOf(first)) continue; const end = ym + '-' + pad(daysIn(ym)), at = end > now ? now : end; out.push({ ym, at, v: netWorth(at).total }); }
    return out;
  }
  /* What the person types most often, for one-tap filling. */
  function favourites(type) {
    const from = addMonths(ymOf(today()), -3), m = {};
    state.transactions.forEach((t) => {
      if (t.type !== type || !t.desc || t.recurringId || t.toName || ymOf(t.date) < from || !acc(t.accountId)) return;
      const k = t.desc.toLowerCase(), x = m[k] || (m[k] = { desc: t.desc, category: t.category, accountId: t.accountId, n: 0, d: '' }); x.n++;
      if (t.date >= x.d) { x.d = t.date; x.desc = t.desc; x.category = t.category; x.accountId = t.accountId; }
    });
    return Object.values(m).filter((x) => x.n > 1).sort((a, b) => b.n - a.n || b.d.localeCompare(a.d)).slice(0, 6);
  }
  /* Categories used in the last three months: always shown in the picker. */
  function usedCats(type) { const from = addMonths(ymOf(today()), -3), s = new Set(); state.transactions.forEach((t) => { if (t.type === type && ymOf(t.date) >= from) s.add(t.category); }); return s; }
  function categoryFor(type, desc) {
    const k = desc.trim().toLowerCase(); if (!k) return null; let hit = null;
    state.transactions.forEach((t) => { if (t.type === type && t.desc.toLowerCase() === k && (!hit || t.date >= hit.date)) hit = t; });
    return hit ? hit.category : null;
  }

  /* ---------- recurring engine: every item keeps its exact next date ---------- */
  function clampDay(ym, day) { return ym + '-' + pad(Math.min(Math.max(1, day), daysIn(ym))); }
  const stepDate = (d, freq, day) => (freq === 'week' ? addDays(d, 7) : clampDay(addMonths(ymOf(d), STEP[freq] || 1), day));
  function runRecurring(quiet) {
    const now = today(); let n = 0;
    state.recurring.forEach((r) => {
      const a = acc(r.accountId); if (!r.active || !a) return;
      const have = new Set(state.transactions.filter((t) => t.recurringId === r.id).map((t) => t.date));
      while (r.next <= now) {
        if (!have.has(r.next)) { state.transactions.push({ id: uid(), type: r.type, amount: r.amount, currency: a.currency, accountId: r.accountId, category: r.category, desc: r.desc, date: r.next, note: 'Recurring', recurringId: r.id, created: Date.now() }); n++; }
        r.next = stepDate(r.next, r.freq, r.day);
      }
    });
    if (n && !quiet) save();
    return n;
  }
  /* After a pause, carry on from today. Payments missed while paused are not added. */
  function resume(r) { const now = today(); while (r.next < now) r.next = stepDate(r.next, r.freq, r.day); }
  /* Everything still to come up to a date: repeating items and entries dated ahead. */
  function upcoming(to) {
    const now = today(), out = [];
    state.recurring.forEach((r) => {
      const a = acc(r.accountId); if (!r.active || !a) return;
      for (let d = r.next, i = 0; d <= to && i < 60; d = stepDate(d, r.freq, r.day), i++) if (d > now) out.push({ date: d, type: r.type, amount: r.amount, currency: a.currency, accountId: a.id, category: r.category, desc: r.desc, recId: r.id });
    });
    state.transactions.forEach((t) => { if (t.date > now && t.date <= to && t.type !== 'transfer' && t.type !== 'loan') out.push({ date: t.date, type: t.type, amount: t.amount, currency: t.currency, accountId: t.accountId, category: t.category, desc: t.desc, txId: t.id }); });
    people().forEach((x) => { if (x.p.due && x.p.due >= now && x.p.due <= to) x.open.forEach((c) => out.push({ date: x.p.due, type: x.by[c] > 0 ? 'income' : 'expense', amount: Math.abs(x.by[c]), currency: c, desc: x.p.name, personId: x.p.id })); });
    return out.sort((x, y) => x.date.localeCompare(y.date));
  }
  /* Average cost per month of an item, for the "fixed costs" total. */
  const perMonth = (r) => (r.freq === 'week' ? (r.amount * 52) / 12 : r.amount / (STEP[r.freq] || 1));

  /* What each person owes, per currency. Plus = they owe you, minus = you owe them. skip = leave one entry out (while editing it). */
  function people(skip) {
    const now = today(), m = {}; state.people.forEach((p) => { m[p.id] = { p, by: {}, last: '' }; });
    state.transactions.forEach((t) => { const x = t.type === 'loan' && t.id !== skip && m[t.person]; if (!x) return; x.by[t.loanCur] = roundTo((x.by[t.loanCur] || 0) + LOAN[t.kind].owe * t.loanAmt, t.loanCur); if (t.date > x.last) x.last = t.date; });
    return Object.values(m).map((x) => { x.open = Object.keys(x.by).filter((c) => x.by[c] !== 0); x.net = x.open.reduce((s, c) => s + convert(x.by[c], c, state.settings.base), 0); x.late = !!(x.open.length && x.p.due && x.p.due < now); return x; })
      .sort((a, b) => (b.open.length > 0) - (a.open.length > 0) || b.late - a.late || Math.abs(b.net) - Math.abs(a.net) || b.last.localeCompare(a.last));
  }
  function owedTotals() { let mine = 0, theirs = 0; const b = state.settings.base; people().forEach((x) => x.open.forEach((c) => { const v = convert(x.by[c], c, b); if (v > 0) mine += v; else theirs -= v; })); return { mine, theirs }; }
  const findPerson = (name) => { const k = name.trim().toLowerCase(); return state.people.find((p) => p.name.toLowerCase() === k); };
  function person(name) { let p = findPerson(name); if (!p) { p = { id: 'p' + uid(), name: name.trim().slice(0, 30), due: null }; state.people.push(p); } return p; }
  function mergePeople(from, into) { state.transactions.forEach((t) => { if (t.person === from) t.person = into; }); state.people = state.people.filter((p) => p.id !== from); }
  /* Older entries kept as expense or income under the person's own "Lend" or "Repaid" category. The note is the name. */
  function oldLoans() {
    const kind = {}; state.cats.forEach((c) => { const l = c.label.toLowerCase(), back = /repa(id|y)|paid ?back|return|got back/.test(l); if (c.type === 'expense') { if (back) kind[c.id] = 'repay'; else if (/\b(lend|lent|loan)/.test(l)) kind[c.id] = 'lend'; } else if (back) kind[c.id] = 'back'; else if (/borrow|\bloan/.test(l)) kind[c.id] = 'borrow'; });
    const g = {}; let nameless = 0;
    state.transactions.forEach((t) => { const k = kind[t.category]; if (!k || t.type === 'loan' || t.type === 'transfer') return; const n = t.desc.trim(); if (!n) { nameless++; return; } const x = g[n.toLowerCase()] || (g[n.toLowerCase()] = { name: n, ids: [], by: {} }); x.ids.push([t.id, k]); x.by[t.currency] = roundTo((x.by[t.currency] || 0) + LOAN[k].owe * t.amount, t.currency); });
    /* Only "Repaid" written, or more came back than was lent: the first half happened before the app, so it is settled, not owed. */
    Object.values(g).forEach((x) => { const ks = x.ids.map((y) => y[1]), out = ks.every((k) => k === 'lend' || k === 'back'), inn = ks.every((k) => k === 'borrow' || k === 'repay'); x.extra = {}; Object.keys(x.by).forEach((c) => { if ((out && x.by[c] < 0) || (inn && x.by[c] > 0)) { x.extra[c] = Math.abs(x.by[c]); x.by[c] = 0; x.before = out ? 'lend' : 'borrow'; } }); });
    return { groups: Object.values(g).sort((a, b) => b.ids.length - a.ids.length), nameless, cats: Object.keys(kind) };
  }
  function moveLoans(groups, cats) {
    let n = 0; const done = new Set();
    groups.forEach((g) => { const p = person(g.name); g.ids.forEach(([id, k]) => { const i = state.transactions.findIndex((t) => t.id === id), t = state.transactions[i]; if (!t) return; state.transactions[i] = { id: t.id, type: 'loan', kind: k, person: p.id, amount: t.amount, currency: t.currency, accountId: t.accountId, loanAmt: t.amount, loanCur: t.currency, category: 'Loan', desc: '', date: t.date, note: t.note || '', created: t.created }; done.add(t.category); n++; });
      const first = state.transactions.filter((t) => t.person === p.id).reduce((m, t) => (t.date < m ? t.date : m), today());
      Object.keys(g.extra || {}).forEach((c) => state.transactions.push({ id: uid(), type: 'loan', kind: g.before, person: p.id, amount: g.extra[c], currency: c, accountId: '', loanAmt: g.extra[c], loanCur: c, category: 'Loan', desc: 'Before the app', date: first, note: '', created: 0 })); });
    const used = new Set([...state.transactions, ...state.recurring, ...state.budgets].map((x) => x.category)); state.cats = state.cats.filter((c) => !cats.includes(c.id) || !done.has(c.id) || used.has(c.id));
    return n;
  }

  /* Deleting an account must not change the balance of the others: money already moved is folded into their starting balance. */
  function removeAccount(id) {
    const now = today();
    state.transactions.forEach((t) => {
      if (t.type !== 'transfer' || t.date > now || (t.accountId !== id && t.toAccountId !== id)) return;
      const from = acc(t.accountId), to = acc(t.toAccountId);
      if (t.toAccountId === id && from && from.id !== id) from.opening = roundTo(num(from.opening) - t.amount - num(t.fee), from.currency);
      if (t.accountId === id && to && to.id !== id) to.opening = roundTo(num(to.opening) + num(t.toAmount, t.amount), to.currency);
    });
    state.accounts = state.accounts.filter((a) => a.id !== id);
    state.transactions.forEach((t) => { if (t.type === 'loan' && t.accountId === id) t.accountId = ''; }); /* people still owe the money */
    state.transactions = state.transactions.filter((t) => t.accountId !== id && t.toAccountId !== id);
    state.recurring = state.recurring.filter((r) => r.accountId !== id);
  }
  function removeCategory(id) {
    const c = state.cats.find((x) => x.id === id); if (!c) return;
    state.cats = state.cats.filter((x) => x.id !== id);
    state.transactions.forEach((t) => { if (t.category === id && t.type === c.type) t.category = 'Other'; });
    state.recurring.forEach((r) => { if (r.category === id) r.category = 'Other'; });
    state.budgets = state.budgets.filter((b) => b.category !== id);
  }

  /* ---------- PIN (a privacy lock for the UI, not encryption; data stays in app storage) ---------- */
  function hashPin(pin, salt) {
    let h1 = 0xdeadbeef ^ 0, h2 = 0x41c6ce57 ^ 0; const s = salt + ':' + pin;
    for (let r = 0; r < 2000; r++) for (let i = 0; i < s.length; i++) { const ch = s.charCodeAt(i); h1 = Math.imul(h1 ^ ch, 2654435761); h2 = Math.imul(h2 ^ ch, 1597334677); }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
  }
  const setPin = (pin) => { const salt = uid(), old = state.settings.lock; state.settings.lock = { salt, hash: hashPin(pin, salt), fails: 0, until: 0, finger: !!(old && old.finger) }; return save(); };
  /* Android checked the finger or the phone's own lock code, so earlier wrong PIN tries no longer matter. */
  const passLock = () => { const l = state.settings.lock; if (l && (l.fails || l.until)) { l.fails = 0; l.until = 0; save(); } };
  const pinWait = () => { const l = state.settings.lock; return l ? Math.max(0, Math.ceil((num(l.until) - Date.now()) / 1000)) : 0; };
  /* Five wrong tries start a wait: 30 seconds, then 1, 2, 4... minutes, up to 15. It survives closing the app. */
  function checkPin(pin) {
    const l = state.settings.lock; if (!l || pinWait() > 0) return false;
    if (hashPin(pin, l.salt) === l.hash) { if (l.fails) { l.fails = 0; l.until = 0; save(true); } return true; }
    l.fails = num(l.fails) + 1;
    if (l.fails >= 5) l.until = Date.now() + Math.min(900, 30 * Math.pow(2, l.fails - 5)) * 1000;
    save(true); return false;
  }

  /* ---------- export / backup ---------- */
  function download(name, content, mime) {
    if (window.AndroidBridge && typeof window.AndroidBridge.saveFile === 'function') { window.AndroidBridge.saveFile(name, mime, content); return; }
    const a = document.createElement('a'), url = URL.createObjectURL(new Blob([content], { type: mime }));
    a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  /* pick: only these entries. Leave it out for everything. */
  function csv(pick) {
    const head = ['Date', 'Type', 'Account', 'Category', 'Description', 'Amount', 'Currency', 'To', 'Amount received', 'Fee', 'Note', 'Currency received'];
    const rows = [...(pick || state.transactions)].sort((a, b) => a.date.localeCompare(b.date)).map((t) => {
      const a = acc(t.accountId), b = t.toAccountId ? acc(t.toAccountId) : null;
      if (t.type === 'loan') { const p = state.people.find((x) => x.id === t.person); return [t.date, LOAN[t.kind].word, a ? a.name : '', 'Loan', (p ? p.name : '') + (t.desc ? ', ' + t.desc : ''), t.amount, t.currency, '', '', '', t.loanCur === t.currency ? t.note || '' : 'Covers ' + t.loanAmt + ' ' + t.loanCur]; }
      return [t.date, t.type, a ? a.name : '', t.type === 'transfer' ? '' : cat(t.type, t.category).label, t.desc || '', t.amount, t.currency, b ? b.name : t.toName || '', t.type === 'transfer' || t.toName ? num(t.toAmount, t.amount) : '', t.fee || '', t.note || '', b ? b.currency : t.toCur || ''];
    });
    return '﻿' + [head, ...rows].map((r) => r.map((v) => { v = String(v == null ? '' : v); if (/^[=+\-@]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; }).join(',')).join('\r\n');
  }
  function exportCSV(pick, tag) { download(`moneymate-entries-${tag || today()}.csv`, csv(pick), 'text/csv'); }
  /* The date is only marked once the file is really saved (Android reports back through __mmSaved). */
  function backup() {
    const copy = JSON.parse(JSON.stringify(state)); copy.settings.lock = null; /* never write the PIN hash into a file */
    copy.settings.lastBackup = today();
    download('moneymate-backup-' + today() + '.json', JSON.stringify(copy, null, 2), 'application/json');
    if (!window.AndroidBridge) markBackup();
  }
  function markBackup() { state.settings.lastBackup = today(); return save(); }

  return {
    VERSION, CURRENCIES, FREQS, catList, cat, uid, load, save, onChange, replaceAll, reset, normalize, snap, unsnap,
    get s() { return state; }, get lastError() { return lastError; }, get loadNote() { return loadNote; },
    today, ymOf, addMonths, addDays, monthLabel, parseD, daysIn, clampDay, isDone, isDate,
    decOf, rateOf, convert, pairRate, fmt, num, roundTo, parseAmt, acc, balances, netWorth, stats, spentInCategory, sentPairs, sentTo, monthsPresent, trend, favourites, categoryFor, usedCats,
    LOAN, people, owedTotals, findPerson, person, mergePeople, oldLoans, moveLoans, runRecurring, resume, stepDate, upcoming, perMonth, removeAccount, removeCategory, setPin, checkPin, passLock, pinWait, download, exportCSV, csv, backup, markBackup,
  };
})();
