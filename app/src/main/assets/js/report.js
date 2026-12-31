/* MoneyMate PDF report. Makes the whole file on the phone, with no library and no internet.
   The file is plain ASCII, so it can go through the same "save a file" door as the backup. */
const MMReport = (() => {
  'use strict';
  const W = 595.28, H = 841.89, M = 40, R = W - M, BOTTOM = H - 56;
  const C = { main: '0b6b5c', dark: '042923', light: 'a1f5e8', ink: '10201e', soft: '566663', line: 'dbe4e2', pale: 'f1f5f4', in: '0b6b5c', out: 'b3261e' };
  const money = (n, c, sign) => MM.fmt(n, c, { force: true, sign }).replace(/[\u00a0\u202f]/g, ' ');
  const day = (d) => { const x = MM.parseD(d); return `${x.getDate()} ${MM.monthLabel(d.slice(0, 7), true)} ${x.getFullYear()}`; };

  /* ---------- the numbers ---------- */
  /* prefix: '2026-12' for a month, '2026' for a year, '' for everything. id: one account, or '' for all. */
  function facts(prefix, id) {
    const s = MM.s, now = MM.today(), base = id ? MM.acc(id).currency : s.settings.base, people = {}; s.people.forEach((p) => { people[p.id] = p.name; });
    const list = s.transactions.filter((t) => t.date.startsWith(prefix) && t.date <= now && (!id || t.accountId === id || t.toAccountId === id)).sort((a, b) => a.date.localeCompare(b.date) || (a.created || 0) - (b.created || 0));
    const from = prefix.length === 7 ? prefix + '-01' : prefix.length === 4 ? prefix + '-01-01' : list.length ? list[0].date : now;
    const last = prefix.length === 7 ? `${prefix}-${String(MM.daysIn(prefix)).padStart(2, '0')}` : prefix.length === 4 ? prefix + '-12-31' : now, to = last < now ? last : now;
    const start = MM.balances(prefix ? MM.addDays(from, -1) : '0000-00-00'), end = MM.balances(to), flow = {}; s.accounts.forEach((a) => { flow[a.id] = { in: 0, out: 0 }; });
    const move = (acc, v) => { const f = flow[acc]; if (f) { if (v > 0) f.in += v; else f.out -= v; } }, inc = {}, exp = {}, add = (m, k, v) => { m[k] = (m[k] || 0) + v; };
    list.forEach((t) => {
      if (t.type === 'loan') { move(t.accountId, MM.LOAN[t.kind].acct * t.amount); const v = MM.convert(t.amount, t.currency, base); if (t.kind === 'lost') add(exp, MM.cat('expense', 'Loss').label, v); if (t.kind === 'letoff') add(inc, 'Loans you need not pay', v); return; }
      if (t.type === 'transfer') { move(t.accountId, -(t.amount + MM.num(t.fee))); move(t.toAccountId, MM.num(t.toAmount, t.amount)); if (t.fee > 0 && (!id || t.accountId === id)) add(exp, MM.cat('expense', 'Fees').label, MM.convert(t.fee, t.currency, base)); return; }
      move(t.accountId, t.type === 'income' ? t.amount : -(t.amount + MM.num(t.fee))); if (t.fee > 0) add(exp, MM.cat('expense', 'Fees').label, MM.convert(t.fee, t.currency, base)); add(t.type === 'income' ? inc : exp, MM.cat(t.type, t.category).label, MM.convert(t.amount, t.currency, base));
    });
    const accounts = s.accounts.filter((a) => !id || a.id === id).map((a) => ({ id: a.id, name: a.name, cur: a.currency, start: start[a.id], in: MM.roundTo(flow[a.id].in, a.currency), out: MM.roundTo(flow[a.id].out, a.currency), end: end[a.id] }));
    let run = id ? start[id] : 0;
    const rows = list.map((t) => {
      const a = MM.acc(t.accountId), b = t.toAccountId ? MM.acc(t.toAccountId) : null, r = { date: t.date, acc: a ? a.name : '', cur: t.currency, sub: '' };
      if (t.type === 'loan') { const L = MM.LOAN[t.kind]; r.what = people[t.person] || 'Someone'; r.cat = L.word; r.v = L.acct * t.amount; r.plain = !L.acct ? t.amount : 0; r.sub = t.desc || ''; if (!a) r.acc = 'No account'; }
      else if (t.type === 'transfer') {
        r.what = `${a ? a.name : ''} → ${b ? b.name : ''}`; r.cat = 'Transfer'; r.sub = [t.desc, t.fee > 0 ? `Fee ${money(t.fee, t.currency)}` : ''].filter(Boolean).join(', ');
        if (id) { if (t.accountId === id) r.v = -(t.amount + MM.num(t.fee)); else { r.v = MM.num(t.toAmount, t.amount); r.cur = b.currency; } } else { r.plain = t.amount; if (b && b.currency !== t.currency) r.sub = [r.sub, `${money(t.toAmount, b.currency)} received`].filter(Boolean).join(', '); }
      } else { const c = MM.cat(t.type, t.category).label; r.what = t.desc || c; r.cat = c; r.v = t.type === 'income' ? t.amount : -(t.amount + (id ? MM.num(t.fee) : 0)); if (t.toName) { r.what = t.toName; r.sub = [t.desc, t.fee > 0 ? `Fee ${money(t.fee, t.currency)}` : '', t.toCur !== t.currency ? `${money(t.toAmount, t.toCur)} received` : ''].filter(Boolean).join(', '); } }
      if (id) { run = MM.roundTo(run + r.v, base); r.run = run; } return r;
    });
    const sum = (m) => Object.values(m).reduce((x, v) => x + v, 0), order = (m) => Object.entries(m).filter((x) => x[1] > 0).sort((x, y) => y[1] - x[1]);
    return { base, from, to, rows, accounts, inc: order(inc), exp: order(exp), incSum: sum(inc), expSum: sum(exp), owed: id ? [] : MM.people().filter((x) => x.open.length) };
  }

  /* ---------- a very small PDF writer ---------- */
  const n2 = (v) => (Math.round(v * 100) / 100).toString(), rgb = (h) => [0, 2, 4].map((i) => (parseInt(h.slice(i, i + 2), 16) / 255).toFixed(3)).join(' ');
  function paper() {
    const F = window.MM_PDF_FONT, pages = [], images = [], seen = {}; let ops = null;
    const width = (s, size, bold) => { const f = F[bold ? 'b' : 'r']; let w = 0; for (const c of s) w += f.w[f.map[c] || 0]; return (w * size) / 1000; };
    const known = (s) => { for (const c of s) if (!(c in F.r.map)) return false; return true; };
    /* Letters our font doesn't have (Malayalam, Arabic, emoji) are drawn by the phone as a small picture, so no name turns into empty boxes. */
    function picture(s, size, bold) {
      const key = `${size}|${bold}|${s}`; if (seen[key]) return seen[key];
      const k = 4, cv = document.createElement('canvas'), font = `${bold ? 700 : 400} ${size * k}px "MM Inter", sans-serif`; let g = cv.getContext('2d'); g.font = font;
      cv.width = Math.max(2, Math.ceil(g.measureText(s).width) + 2); cv.height = Math.ceil(size * k * 1.6); g = cv.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height); g.font = font; g.fillStyle = '#' + C.ink; g.textBaseline = 'alphabetic'; g.fillText(s, 1, size * k * 1.15);
      const px = g.getImageData(0, 0, cv.width, cv.height).data; let hex = '';
      for (let y = 0; y < cv.height; y++) { let row = ''; for (let x = 0; x < cv.width; x++) { const i = (y * cv.width + x) * 4; row += Math.round((px[i] * 0.3 + px[i + 1] * 0.6 + px[i + 2] * 0.1) / 17).toString(16); } hex += row.length % 2 ? row + '0' : row; }
      images.push({ w: cv.width, h: cv.height, hex }); return (seen[key] = { n: images.length, w: cv.width / k, h: cv.height / k });
    }
    const wide = (s, size, bold) => (known(s) ? width(s, size, bold) : picture(s, size, bold).w);
    const cut = (s, max, size, bold) => { if (wide(s, size, bold) <= max) return s; let a = [...s]; while (a.length > 1 && width(a.join('') + '…', size, bold) > max) a.pop(); if (!known(s)) while (a.length > 1 && wide(a.join(''), size, bold) > max) a = a.slice(0, Math.max(1, Math.floor(a.length * 0.9))); return a.join('').trimEnd() + (known(s) ? '…' : ''); };
    const api = {
      width: wide, cut,
      page() { ops = []; pages.push(ops); },
      text(x, y, s, o = {}) {
        s = String(s).replace(/\s+/g, ' ').trim(); if (!s) return; const size = o.size || 9, b = !!o.bold; if (o.max) s = cut(s, o.max, size, b); const w = wide(s, size, b), at = o.right ? x - w : o.center ? x - w / 2 : x;
        if (!known(s)) { const p = picture(s, size, b); ops.push(`q ${n2(p.w)} 0 0 ${n2(p.h)} ${n2(at)} ${n2(H - y - p.h + size * 1.15)} cm /I${p.n} Do Q`); return; }
        const m = F[b ? 'b' : 'r'].map; ops.push(`BT /${b ? 'B' : 'R'} ${size} Tf ${rgb(o.color || C.ink)} rg 1 0 0 1 ${n2(at)} ${n2(H - y)} Tm <${[...s].map((c) => m[c].toString(16).padStart(4, '0')).join('')}> Tj ET`);
      },
      rect(x, y, w, h, color) { ops.push(`${rgb(color)} rg ${n2(x)} ${n2(H - y - h)} ${n2(w)} ${n2(h)} re f`); },
      line(y, color, x1 = M, x2 = R) { ops.push(`${rgb(color || C.line)} RG 0.6 w ${n2(x1)} ${n2(H - y)} m ${n2(x2)} ${n2(H - y)} l S`); },
      box(x, y, w, h, r, color, edge) {
        const k = r * 0.5523, b = H - y - h, t = H - y, e = x + w, f = (...a) => a.map(n2).join(' ');
        ops.push(`${color ? rgb(color) + ' rg ' : ''}${edge ? rgb(edge) + ' RG 0.8 w ' : ''}${f(x + r, b)} m ${f(e - r, b)} l ${f(e - r + k, b, e, b + r - k, e, b + r)} c ${f(e, t - r)} l ${f(e, t - r + k, e - r + k, t, e - r, t)} c ${f(x + r, t)} l ${f(x + r - k, t, x, t - r + k, x, t - r)} c ${f(x, b + r)} l ${f(x, b + r - k, x + r - k, b, x + r, b)} c h ${color && edge ? 'B' : color ? 'f' : 'S'}`);
      },
      raw(s) { ops.push(s); }, on(i, fn) { const keep = ops; ops = pages[i]; fn(); ops = keep; }, get count() { return pages.length; },
      finish(title) {
        const obj = [], put = (s) => { obj.push(s); return obj.length; }, stream = (head, data) => put(`<< ${head} /Length ${data.length} >>\nstream\n${data}\nendstream`), utf16 = (s) => '<FEFF' + [...Array(s.length)].map((_, i) => s.charCodeAt(i).toString(16).padStart(4, '0')).join('') + '>';
        const font = (k, name) => {
          const f = F[k], file = stream(`/Filter [/ASCII85Decode /FlateDecode] /Length1 ${f.len}`, f.data), d = put(`<< /Type /FontDescriptor /FontName /${name} /Flags 32 /FontBBox [${f.box.join(' ')}] /ItalicAngle 0 /Ascent ${f.asc} /Descent ${f.desc} /CapHeight ${f.cap} /StemV ${k === 'b' ? 140 : 80} /FontFile2 ${file} 0 R >>`);
          const kid = put(`<< /Type /Font /Subtype /CIDFontType2 /BaseFont /${name} /CIDSystemInfo << /Registry (Adobe) /Ordering (Identity) /Supplement 0 >> /FontDescriptor ${d} 0 R /DW 600 /W [0 [${f.w.join(' ')}]] /CIDToGIDMap /Identity >>`);
          const pairs = Object.entries(f.map).map(([c, g]) => `<${g.toString(16).padStart(4, '0')}> <${c.charCodeAt(0).toString(16).padStart(4, '0')}>`), parts = []; while (pairs.length) { const p = pairs.splice(0, 100); parts.push(`${p.length} beginbfchar\n${p.join('\n')}\nendbfchar`); }
          const uni = stream('', `/CIDInit /ProcSet findresource begin\n12 dict begin\nbegincmap\n/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def\n/CMapName /Adobe-Identity-UCS def\n/CMapType 2 def\n1 begincodespacerange\n<0000> <FFFF>\nendcodespacerange\n${parts.join('\n')}\nendcmap\nCMapName currentdict /CMap defineresource pop\nend\nend`);
          return put(`<< /Type /Font /Subtype /Type0 /BaseFont /${name} /Encoding /Identity-H /DescendantFonts [${kid} 0 R] /ToUnicode ${uni} 0 R >>`);
        };
        const r = font('r', 'MMAAAA+Inter-Regular'), b = font('b', 'MMBBBB+Inter-Bold');
        const im = images.map((i) => stream(`/Type /XObject /Subtype /Image /Width ${i.w} /Height ${i.h} /ColorSpace /DeviceGray /BitsPerComponent 4 /Filter /ASCIIHexDecode`, i.hex + '>'));
        const res = put(`<< /Font << /R ${r} 0 R /B ${b} 0 R >>${im.length ? ` /XObject << ${im.map((o, i) => `/I${i + 1} ${o} 0 R`).join(' ')} >>` : ''} >>`), tree = obj.length + pages.length * 2 + 1;
        const kids = pages.map((p) => { const c = stream('', p.join('\n')); return put(`<< /Type /Page /Parent ${tree} 0 R /MediaBox [0 0 ${W} ${H}] /Resources ${res} 0 R /Contents ${c} 0 R >>`); });
        put(`<< /Type /Pages /Kids [${kids.map((k) => k + ' 0 R').join(' ')}] /Count ${kids.length} >>`); const root = put(`<< /Type /Catalog /Pages ${tree} 0 R /Lang (en-GB) /ViewerPreferences << /DisplayDocTitle true >> >>`), info = put(`<< /Title ${utf16(title)} /Creator (MoneyMate) >>`);
        let out = '%PDF-1.4\n'; const pos = obj.map((o, i) => { const at = out.length; out += `${i + 1} 0 obj\n${o}\nendobj\n`; return at; }), x = out.length;
        return out + `xref\n0 ${obj.length + 1}\n0000000000 65535 f \n${pos.map((p) => String(p).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<< /Size ${obj.length + 1} /Root ${root} 0 R /Info ${info} 0 R >>\nstartxref\n${x}\n%%EOF\n`;
      },
    };
    return api;
  }

  /* ---------- the page design ---------- */
  function build(prefix, id) {
    const f = facts(prefix, id), p = paper(), s = MM.s, period = prefix.length === 7 ? MM.monthLabel(prefix) : prefix || 'All time', one = id && f.accounts[0], title = `Money report, ${period}`; let y = 0;
    const newPage = () => { p.page(); y = M; }, need = (h, again) => { if (y + h <= BOTTOM) return; newPage(); if (again) again(); };
    const heading = (t, note, keep) => { need((note ? 44 : 32) + (keep || 60)); y += 24; p.text(M, y, t, { size: 13, bold: true }); if (note) { y += 14; p.text(M, y, note, { size: 8, color: C.soft }); } y += 8; };
    const head = (cols) => { p.box(M, y, R - M, 20, 6, C.pale); cols.forEach((c) => p.text(c.right ? c.x + c.w - 8 : c.x + 8, y + 13, c.t, { size: 8, bold: true, color: C.soft, right: c.right })); y += 20; };
    const cell = (c, t, o = {}) => { /* words may be shortened, amounts never: they get smaller until they fit */
      if (!c.right) return p.text(c.x + 8, y + 14, t, { max: c.w - 12, ...o }); let z = o.size || 9; while (z > 4 && p.width(t, z, o.bold) > c.w - 12) z -= 0.5; p.text(c.x + c.w - 8, y + 14, t, { ...o, size: z, right: true });
    };
    const grid = (defs) => { let x = M; return defs.map(([t, w, right]) => { const c = { t, x, w, right }; x += w; return c; }); };

    newPage();
    p.box(M, y, 32, 32, 6, C.main); p.raw(`${rgb(C.light)} RG 1.6 w 1 J 1 j ${n2(M + 8)} ${n2(H - y - 22)} m ${n2(M + 8)} ${n2(H - y - 11)} l ${n2(M + 24)} ${n2(H - y - 11)} l ${n2(M + 24)} ${n2(H - y - 22)} l ${n2(M + 8)} ${n2(H - y - 22)} l h ${n2(M + 19)} ${n2(H - y - 16.5)} m ${n2(M + 20)} ${n2(H - y - 16.5)} l S`);
    p.text(M + 44, y + 21, 'MoneyMate', { size: 13, bold: true, color: C.main }); if (s.settings.name) p.text(R, y + 13, s.settings.name, { size: 10, bold: true, right: true, max: 240 }); p.text(R, y + 27, `Made on ${day(MM.today())}`, { size: 8, color: C.soft, right: true });
    y += 72; p.text(M, y, 'Money report', { size: 24, bold: true }); y += 18; p.text(M, y, `${period}  ·  ${one ? one.name : 'All accounts'}  ·  ${day(f.from)} to ${day(f.to)}`, { size: 10, color: C.soft, max: R - M }); y += 16;

    const boxes = one ? [['Balance at the start', money(one.start, one.cur)], ['In', money(one.in, one.cur), C.light], ['Out', money(one.out, one.cur)], ['Balance at the end', money(one.end, one.cur)]] : [['Money in', money(f.incSum, f.base)], ['Money out', money(f.expSum, f.base)], [f.incSum - f.expSum < 0 ? 'Spent more than came in' : 'Left over', money(Math.abs(f.incSum - f.expSum), f.base)]];
    const gap = 8, bw = (R - M - gap * (boxes.length - 1)) / boxes.length;
    boxes.forEach(([t, v], i) => { const x = M + i * (bw + gap), hot = i === boxes.length - 1; p.box(x, y, bw, 56, 6, hot ? C.dark : C.pale); p.text(x + 12, y + 20, t, { size: 8, color: hot ? C.light : C.soft }); let z = one ? 13 : 16; while (z > 5 && p.width(v, z, true) > bw - 24) z--; p.text(x + 12, y + 42, v, { size: z, bold: true, color: hot ? 'ffffff' : C.ink }); }); y += 56;
    y += 14; p.text(M, y, one ? 'In and Out include transfers and loans on this account.' : 'Transfers between your own accounts, and money you lent or got back, are not counted here.', { size: 8, color: C.soft });

    if (!one && f.accounts.length) {
      heading('Accounts', 'Here, In and Out also include transfers and loans.', 50); const g = grid([['Account', 155], ['Start', 90, 1], ['In', 90, 1], ['Out', 90, 1], ['End', 90.28, 1]]); head(g);
      f.accounts.forEach((a) => { need(22, () => head(g)); cell(g[0], a.name, { bold: true }); cell(g[1], money(a.start, a.cur)); cell(g[2], money(a.in, a.cur)); cell(g[3], money(a.out, a.cur)); cell(g[4], money(a.end, a.cur), { bold: true }); y += 22; p.line(y); });
    }
    const bars = (t, list, total, color) => {
      if (!list.length) return; heading(t, '', 50); const g = grid([['Category', 155], ['', 200], ['Share', 60, 1], ['Amount', 100.28, 1]]); head(g); const top = list[0][1];
      list.forEach(([k, v]) => { need(22, () => head(g)); cell(g[0], k); p.box(g[1].x, y + 8, 190, 6, 3, C.pale); p.box(g[1].x, y + 8, Math.max(6, (190 * v) / top), 6, 3, color); cell(g[2], v / total < 0.005 ? '<1%' : Math.round((v / total) * 100) + '%', { color: C.soft }); cell(g[3], money(v, f.base), { bold: true }); y += 22; p.line(y); });
      need(24); cell(g[0], 'Total', { bold: true }); cell(g[3], money(total, f.base), { bold: true }); y += 22;
    };
    bars('Where it went', f.exp, f.expSum, C.main); bars('Where it came from', f.inc, f.incSum, C.main);

    if (f.owed.length) {
      heading('Lent and borrowed', `Open on ${day(MM.today())}, not only from this time.`, 50); const g = grid([['Person', 215], ['', 180], ['Amount', 120.28, 1]]); head(g);
      f.owed.forEach((x) => x.open.forEach((c) => { need(22, () => head(g)); cell(g[0], x.p.name, { bold: true }); cell(g[1], (x.by[c] > 0 ? 'Owes you' : 'You owe') + (x.p.due ? `, by ${day(x.p.due)}` : ''), { color: C.soft }); cell(g[2], money(Math.abs(x.by[c]), c), { bold: true }); y += 22; p.line(y); }));
    }

    heading('All entries', `${f.rows.length} ${f.rows.length === 1 ? 'entry' : 'entries'}, oldest first.`, 60);
    const g = one ? grid([['Date', 66], ['Details', 169], ['Category', 100], ['Amount', 88, 1], ['Balance', 92.28, 1]]) : grid([['Date', 66], ['Details', 160], ['Category', 98], ['Account', 92], ['Amount', 99.28, 1]]); head(g);
    if (one) { cell(g[0], day(f.from), { color: C.soft, size: 8.5 }); cell(g[1], 'Balance at the start', { color: C.soft }); cell(g[4], money(one.start, one.cur), { bold: true }); y += 22; p.line(y); }
    f.rows.forEach((r) => {
      const h = r.sub ? 32 : 22; need(h, () => head(g)); cell(g[0], day(r.date), { color: C.soft, size: 8.5 }); cell(g[1], r.what); cell(g[2], r.cat, { color: C.soft }); const a = one ? g[3] : g[4], v = r.plain ? money(r.plain, r.cur) : money(r.v, r.cur, true);
      cell(a, v, { bold: true, color: !r.plain && r.v > 0 ? C.in : C.ink }); if (one) cell(g[4], money(r.run, one.cur)); else cell(g[3], r.cat === 'Transfer' ? '' : r.acc, { color: C.soft });
      if (r.sub) { y += 11; p.text(g[1].x + 8, y + 14, r.sub, { size: 7.5, color: C.soft, max: g[1].w + g[2].w - 16 }); y -= 11; } y += h; p.line(y);
    });
    for (let i = 0; i < p.count; i++) p.on(i, () => { p.line(H - 44); p.text(M, H - 30, 'Made by MoneyMate from your own entries. This is not a bank statement.', { size: 7.5, color: C.soft }); p.text(R, H - 30, `Page ${i + 1} of ${p.count}`, { size: 7.5, color: C.soft, right: true }); });
    return p.finish(title);
  }
  return { build, facts };
})();
