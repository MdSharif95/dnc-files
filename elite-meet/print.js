/* Printed pages (Print, or Save as PDF in the print window) and Excel files. Super Admin only. */
const OUT = (() => {
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), no = s => String(s).replace(/^([A-Z]+)(\d)/, '$1 $2');
  const time = ms => ms ? new Date(ms).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'Asia/Kolkata' }).toUpperCase() : '', id = g => no(g.no), nm = g => g.cand || g.name, byId = (a, b) => a.no.localeCompare(b.no, 'en', { numeric: true });
  const top = t => '<div class="top"><div><h1>' + t + '</h1>Royal Matchmaking – Elite Families Meet · 20 Dec 2026</div><img src="img/dream-alliance.png" alt=""></div>';
  const table = (h, rows) => '<table><thead><tr>' + h.map(x => '<th>' + x + '</th>').join('') + '</tr></thead><tbody>' + rows.map(r => '<tr>' + r.map(x => '<td' + (/^\+?\d{6,}$|^\d+:\d+ [AP]M$|^[A-Z]{2,4} \d+$/.test(x) ? ' class="nw"' : '') + '>' + esc(x) + '</td>').join('') + '</tr>').join('') + '</tbody></table>';
  async function show(html) { const p = document.getElementById('print'); p.innerHTML = html; await Promise.all([...p.querySelectorAll('img')].map(i => i.decode().catch(() => {}))); await document.fonts.ready; if (!window.NO_PRINT) window.print(); }

  /* The form for the hall: tick the profiles by hand, or scan the QR and choose on the phone. */
  function form(S, url) {
    const L = S.g.filter(g => g.show !== false && g.state !== 'cancelled').sort(byId), grp = [['Bride', 'மணமகள் / Bride'], ['Groom', 'மணமகன் / Groom'], ['', L.some(g => g.side) ? 'மற்றவை / Others' : 'Profiles']], cv = document.createElement('canvas'); let img = '';
    if (url) { cv.width = cv.height = 640; INVITE.qr(cv.getContext('2d'), url, 0, 0, 640); img = '<img alt="QR" style="width:34mm;height:34mm;flex:none" src="' + cv.toDataURL() + '">'; }
    return show(top('Interested Profiles Form') + '<div style="display:flex;gap:16px;align-items:center"><div style="flex:1"><div class="own"><p>உங்கள் ID</p><p style="flex:2">உங்கள் பெயர்</p></div><b>பிடித்த profile-ன் பெட்டியில் ✓ செய்யவும்.</b> மீட்டிங் முடிந்ததும் இந்த form-ஐ எங்கள் team-இடம் கொடுக்கவும்.<br>Phone-ல் தேர்வு செய்ய: QR-ஐ scan செய்து, உங்கள் ID போடவும்.</div>' + img + '</div>' +
      grp.map(([k, t]) => { const a = L.filter(g => (g.side || '') === k); return a.length ? '<h2>' + t + ' (' + a.length + ')</h2><div class="ids">' + a.map(g => '<div class="k"><i></i><b>' + esc(id(g)) + '</b><span>' + esc(nm(g)) + '</span></div>').join('') + '</div>' : ''; }).join(''));
  }
  function register(S, s) {
    const h = ['#', 'ID', 'Name', 'Mobile', 'RM', 'Fee', 'Members', 'Time'], r = L => L.map((g, i) => [i + 1, id(g) + (g.elite ? ' / ' + g.elite : ''), g.name + (g.spot ? ' (On-spot)' : '') + (g.nc ? ' (Not coming)' : ''), g.mobile, g.rm, g.paid ? 'Paid' : 'Not paid', g.in || '', time(g.at)]), came = [...s.came].reverse();
    return show(top('Entry Register') + '<p><b>' + s.came.length + '</b> families came, <b>' + s.persons + '</b> members · Elite ' + s.elite.length + ' of ' + s.eliteAll.length + ' · On-spot ' + s.spot.length + ' · Not yet come ' + s.pend.length + '</p><h2>Came (' + came.length + ')</h2>' + table(h, r(came)) + '<h2>Not yet come (' + s.pend.length + ')</h2>' + table(h.slice(0, 6), r([...s.pend].sort(byId)).map(x => x.slice(0, 6))));
  }
  function likes(S, K) {
    return show(top('Interested Profiles Report') + '<p><b>' + S.picks.length + '</b> choices by <b>' + K.from.length + '</b> families · Mutual <b>' + K.mutual.length + '</b></p>' + (K.mutual.length ? '<h2>Mutual interest</h2>' + table(['ID', 'Name', 'RM', 'ID', 'Name', 'RM'], K.mutual.map(([a, b]) => [id(a), nm(a), a.rm, id(b), nm(b), b.rm])) : '') +
      '<h2>Most chosen</h2>' + table(['Times', 'ID', 'Name', 'Details', 'RM', 'Chosen by'], K.to.map(x => [x.by.length, id(x.g), nm(x.g), [x.g.side, x.g.age, x.g.job, x.g.city].filter(Boolean).join(', '), x.g.rm, x.by.map(p => id(p.g) + ' ' + nm(p.g)).join('; ')])) +
      '<h2>Who chose whom</h2>' + table(['ID', 'Name', 'RM', 'Interested in'], K.from.map(x => [id(x.g), nm(x.g), x.g.rm, x.to.map(p => id(p.g) + ' ' + nm(p.g)).join('; ')])));
  }
  function fb(S) {
    const a = S.fb.filter(f => f.rating), av = a.length ? (a.reduce((x, f) => x + f.rating, 0) / a.length).toFixed(1) : '-';
    return show(top('Feedback Report') + '<p>Average <b>' + av + ' / 5</b> from <b>' + a.length + '</b> families</p>' + table(['ID', 'Name', 'Rating', 'What was good', 'What was lacking', 'Continue Elite membership'], S.fb.map(f => [no(f.no), f.name, f.rating || '', f.good, f.bad, f.member])));
  }

  /* ---------- Excel ---------- */
  let lib; const excel = () => lib || (lib = new Promise((ok, bad) => { const s = document.createElement('script'); s.src = 'lib/exceljs.min.js'; s.onload = () => ok(window.ExcelJS); s.onerror = () => { lib = null; bad(new Error('Excel கருவி திறக்கவில்லை. Network பார்க்கவும்.')); }; document.body.append(s); }));
  function sheet(wb, name, cols, rows) {
    const w = wb.addWorksheet(name, { views: [{ state: 'frozen', ySplit: 1 }] }); w.columns = cols.map(c => ({ header: c[0], width: c[1], style: { alignment: { vertical: 'top', wrapText: c[1] > 34 }, numFmt: c[2] || 'General' } })); rows.forEach(r => w.addRow(r.map(x => x === '' || x == null ? null : x)));
    const h = w.getRow(1); h.height = 22; h.eachCell(c => { c.font = { bold: true, color: { argb: 'FFFFFFFF' } }; c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF4A1760' } }; c.alignment = { vertical: 'middle' }; }); w.autoFilter = { from: { row: 1, column: 1 }, to: { row: Math.max(1, rows.length + 1), column: cols.length } }; return w;
  }
  async function save(wb, name) { const b = new Blob([await wb.xlsx.writeBuffer()], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); }
  const COLS = [['Elite ID', 13, '@'], ['Receipt No', 13, '@'], ['Title', 18], ['Customer Name', 26], ['Mobile', 15, '@'], ['Groom/Bride', 13], ['Candidate Name', 24], ['Age', 7], ['Education', 18], ['Occupation', 22], ['City', 16], ['Community', 16], ['RM', 22], ['Persons', 9], ['Paid', 9]];
  async function sample() {
    const X = await excel(), wb = new X.Workbook(), w = sheet(wb, 'Guest List', COLS, [['DAE2041', 'RD101', '', 'Sample Guest One', '9000000001', 'Groom', 'Sample Groom', 29, 'B.E', 'Software Engineer', 'Chennai', '', 'RM Name', 4, 'Yes'], ['DAE2048', 'RD102', '', 'Sample Guest Two', '9000000002', 'Bride', 'Sample Bride', 26, 'MBA', 'Bank Officer', 'Salem', '', 'RM Name', 3, 'Yes']]);
    for (let r = 2; r <= 500; r++) { w.getCell(r, 3).dataValidation = { type: 'list', allowBlank: true, formulae: ['"Mr/Ms.,Mr.,Mrs.,Ms.,Mr. & Mrs.,Dr."'] }; w.getCell(r, 6).dataValidation = { type: 'list', allowBlank: true, formulae: ['"Groom,Bride"'] }; w.getCell(r, 15).dataValidation = { type: 'list', allowBlank: true, formulae: ['"Yes,No,Free"'] }; }
    const n = wb.addWorksheet('How to fill'); n.columns = [{ width: 22 }, { width: 16 }, { width: 84 }];
    [['Column', 'Needed?', 'What to write'], ['Order of rows', '', 'Guests see the profiles in the same order as the rows in this list'], ['Title', 'Optional', 'Respectful word before the name: Mr., Mrs., Ms., Dr. If blank, "Mr/Ms." is added by itself. Seen only on the invitation, messages, guest phone and gate, not in reports'], ['Customer Name', 'Yes', 'Name used in the WhatsApp message. Write only the name, like Kumar'], ['Mobile', 'Yes', '10 digit WhatsApp number. Without it no message can go'], ['Elite ID', 'Optional', 'Your Elite membership ID. Kept in the reports and can be searched. Guests see only the RD number'], ['Receipt No', 'Best to have', 'RD number, like RD101. This is the ID on the invitation, on the guest phone and on the printed form. If blank, a new number is given'], ['Groom/Bride', 'Best to have', 'Groom or Bride. Splits the printed form and the reports'], ['Candidate Name', 'Best to have', 'Name of the groom or bride, shown in the profile list. If blank, Customer Name is shown'], ['Age, Education, Occupation, City', 'Best to have', 'The only details other families will see, along with ID and name'], ['Community', 'Optional', 'Never shown to other guests'], ['RM', 'Optional', 'Relationship Manager name, used in reports'], ['Persons', 'Optional', 'Number of persons booked'], ['Paid', 'Optional', 'Yes, No or Free. If blank: Yes when there is a Receipt No'], [], ['Delete the two sample rows before you fill the list. Extra columns are ignored.']].forEach(r => n.addRow(r));
    n.getRow(1).font = { bold: true }; n.eachRow(r => r.eachCell(c => { c.alignment = { wrapText: r.number < 16, vertical: 'top' }; })); await save(wb, 'Elite Meet - Guest List Sample.xlsx');
  }
  async function all(S, s, K) {
    const X = await excel(), wb = new X.Workbook(), d = ms => ms ? new Date(ms + 19800000) : '', T = 'dd-mmm hh:mm AM/PM', m = g => k => g.ms[k][0];
    sheet(wb, 'Summary', [['Item', 34], ['Count', 12]], [['Elite families invited', s.eliteAll.length], ['Elite families came', s.elite.length], ['On-spot families', s.spot.length], ['Families not yet come', s.pend.filter(g => !g.nc).length], ['Families not coming (told RM)', s.pend.filter(g => g.nc).length], ['Members inside', s.persons], ['On-spot fee paid', s.spot.filter(g => g.paid).length], ['On-spot fee not paid', s.spot.filter(g => !g.paid).length], ['Interested choices', S.picks.length], ['Families who chose', K.from.length], ['Mutual interest pairs', K.mutual.length], ['Feedback received', S.fb.length]]);
    sheet(wb, 'Guests', COLS.filter(c => c[0] !== 'Community').concat([['Type', 10], ['Status', 12], ['Not coming: told by', 20], ['Members came', 14], ['Entry time', 18, T], ['Invite', 13], ['Welcome', 13], ['Thank-you', 13]]), [...S.g].sort(byId).map(g => [g.elite, g.no, g.title, g.name, g.mobile, g.side, g.cand, +g.age || '', g.edu, g.job, g.city, g.rm, g.booked || '', g.paid ? 'Yes' : 'No', g.spot ? 'On-spot' : 'Elite', g.in ? 'Came' : g.state === 'cancelled' ? 'Cancelled' : g.nc ? 'Not coming' : 'Not yet', g.nc ? g.ncBy : '', g.in || '', d(g.at), m(g)('invite'), m(g)('welcome'), m(g)('thanks')]));
    const P = new Map(S.g.map(g => [g.no, g])), r = p => { const a = P.get(p.f), b = P.get(p.t); return a && b ? [d(p.at), a.no, nm(a), a.mobile, a.rm, b.no, nm(b), b.mobile, b.rm, p.s] : null; };
    sheet(wb, 'Interested', [['Time', 18, T], ['From ID', 12], ['From Name', 24], ['From Mobile', 15], ['From RM', 20], ['Interested in ID', 16], ['Interested in Name', 24], ['Their Mobile', 15], ['Their RM', 20], ['How', 13]], S.picks.map(r).filter(Boolean));
    sheet(wb, 'Most chosen', [['Times chosen', 14], ['ID', 12], ['Name', 24], ['Groom/Bride', 13], ['RM', 20], ['Chosen by', 70]], K.to.map(x => [x.by.length, x.g.no, nm(x.g), x.g.side, x.g.rm, x.by.map(p => (p.g.no) + ' ' + nm(p.g)).join('; ')]));
    sheet(wb, 'Mutual', [['ID 1', 12], ['Name 1', 24], ['RM 1', 20], ['ID 2', 12], ['Name 2', 24], ['RM 2', 20]], K.mutual.map(([a, b]) => [a.no, nm(a), a.rm, b.no, nm(b), b.rm]));
    sheet(wb, 'Feedback', [['Time', 18, T], ['Entry No', 12], ['Name', 24], ['Rating', 9], ['What was good', 42], ['What was lacking', 42], ['Continue Elite membership', 26]], S.fb.map(f => [d(f.at), f.no, f.name, f.rating || '', f.good, f.bad, f.member])); await save(wb, 'Elite Meet Report ' + new Date().toLocaleDateString('en-GB', { timeZone: 'Asia/Kolkata' }).replace(/\//g, '-') + '.xlsx');
  }
  /* first sheet of an uploaded file, as plain rows */
  async function open(file) {
    if (/\.(csv|tsv|txt)$/i.test(file.name)) return rows(await file.text()); if (!/\.xlsx$/i.test(file.name)) throw new Error('.xlsx அல்லது .csv file மட்டும் எடுக்கும். பழைய .xls என்றால் Save As .xlsx செய்யவும்.');
    const X = await excel(), wb = new X.Workbook(); await wb.xlsx.load(await file.arrayBuffer()); const w = wb.worksheets.find(x => x.state === 'visible') || wb.worksheets[0], R = [];
    w.eachRow({ includeEmpty: false }, r => { const a = []; r.eachCell({ includeEmpty: true }, (c, i) => { const v = c.value; a[i - 1] = v == null ? '' : v instanceof Date ? v.toISOString().slice(0, 10) : typeof v === 'object' ? String(v.result != null ? v.result : v.richText ? v.richText.map(t => t.text).join('') : v.text != null ? v.text : '') : String(v); }); R.push(Array.from(a, x => x || '')); }); return R;
  }
  /* cells copied from Excel, or a CSV */
  function rows(t) {
    const sep = t.includes('\t') ? '\t' : ',', R = [[]]; let c = '', q = false;
    for (let i = 0; i < t.length; i++) { const x = t[i]; if (q) { if (x === '"') { if (t[i + 1] === '"') { c += x; i++; } else q = false; } else c += x; } else if (x === '"' && !c) q = true; else if (x === sep) { R.at(-1).push(c); c = ''; } else if (x === '\n') { R.at(-1).push(c); c = ''; R.push([]); } else if (x !== '\r' && x !== '\ufeff') c += x; }
    R.at(-1).push(c); return R.filter(r => r.some(x => x.trim()));
  }
  return { form, register, likes, fb, sample, all, open, rows };
})();
