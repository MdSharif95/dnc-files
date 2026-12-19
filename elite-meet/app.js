{
const $ = id => document.getElementById(id), P = new URLSearchParams(location.search);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const mem = { get(k) { try { return localStorage.getItem('em-' + k) || ''; } catch (e) { return ''; } }, set(k, v) { try { localStorage.setItem('em-' + k, v); } catch (e) {} } };
const demo = window.DEMO || null, sid = P.get('s') || window.SID || ''; let key = location.hash.slice(1);
const S = { role: '', name: '', g: [], rms: [], due: {}, why: {}, set: {}, picks: [], fb: [], links: [], pro: [], rmf: '', dq: '', mf: 'out', mq: '', tab: '', filter: 'in', rf: '', cf: '', lf: 'who', busy: false, fresh: false, last: null, open: null, run: '' };
const time = ms => ms ? new Date(ms).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'Asia/Kolkata' }).toUpperCase() : '';
const full = ms => ms ? new Date(ms).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'Asia/Kolkata' }) : '';
const local = ms => new Date(ms + 19800000).toISOString().slice(0, 16), no = s => String(s).replace(/^([A-Z]+)(\d)/, '$1 $2'), id = g => no(g.no), nm = g => g.cand || g.name;
/* only for what the customer sees, and the gate screen; reports keep the plain name */
const polite = g => ((g.title || '') + ' ' + g.name).trim();
const TT = ['Mr/Ms.', 'Mr.', 'Mrs.', 'Ms.', 'Mr. & Mrs.', 'Dr.', 'None'], topt = v => '<option value="">Default</option>' + TT.map(t => '<option' + (t === v ? ' selected' : '') + '>' + esc(t) + '</option>').join('');
const uid = () => 'E' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8), net = m => Object.assign(new Error(m), { net: true });
async function call(action, d, ms) {
  const q = Object.assign({ action, key }, d); let r;
  if (demo) r = await demo.api(q);
  else {
    if (!/^[\w-]{20,}$/.test(sid) || key.length < 30) throw Object.assign(new Error('உங்களுக்கு வந்த link-ஐ முழுமையாகத் திறக்கவும்.'), { gone: true });
    const ac = new AbortController(), t = setTimeout(() => ac.abort(), ms || 30000);
    try { r = await (await fetch('https://script.google.com/macros/s/' + sid + '/exec', { method: 'POST', body: JSON.stringify(q), signal: ac.signal })).json(); }
    catch (e) { throw net('Network பிரச்சனை. மீண்டும் முயற்சிக்கவும்.'); } finally { clearTimeout(t); }
  }
  if (!r.ok) throw Object.assign(new Error(r.error || 'Error'), { gone: r.gone, busy: r.busy, off: r.off });
  return r;
}
let tt; function toast(m) { $('toast').textContent = m; $('toast').hidden = false; clearTimeout(tt); tt = setTimeout(() => $('toast').hidden = true, 3800); }
async function copy(t) { try { await navigator.clipboard.writeText(t); toast('Copy ஆனது'); } catch (e) { toast('Copy ஆகவில்லை'); } }
/* runs a button's work once, shows its error, and frees the button again */
async function busy(b, fn) { if (b.disabled) return; b.disabled = true; try { await fn(); } catch (e) { toast(e.message); } if (b.isConnected) b.disabled = false; }

/* ---------- start ---------- */
const TABS = { super: [['msg', 'Messages'], ['guests', 'Guests'], ['files', 'Import / Export'], ['links', 'Links'], ['set', 'WhatsApp settings'], ['dash', 'Report'], ['like', 'Interested'], ['fbk', 'Feedback'], ['scan', 'Scan'], ['ids', 'பெயர் / ID'], ['spot', 'On-spot']], head: [['dash', 'Report'], ['like', 'Interested'], ['fbk', 'Feedback']], rm: [['mine', 'என் customers'], ['like', 'Interested']], gate: [['scan', 'Scan'], ['ids', 'பெயர் / ID'], ['spot', 'On-spot'], ['dash', 'வந்தவர்கள்']] };
const LIVE = ['dash', 'mine', 'like', 'fbk', 'msg', 'ids'];
const typing = () => { const a = document.activeElement; return a && /INPUT|TEXTAREA|SELECT/.test(a.tagName) && $('main').contains(a); };
async function load(first) {
  try {
    const r = await call('data'); Object.assign(S, { role: r.role, name: r.name, g: r.guests, rms: r.rms || [], due: r.due || {}, why: r.why || {}, set: r.set || {}, picks: r.picks || [], pro: r.pro || [], fb: r.fb || [], links: r.links || [], form: r.form, base: r.base || (r.role === 'rm' ? location.origin + location.pathname + (window.SID === sid ? '' : '?s=' + sid) + '#' : ''), hook: r.hook, hasKey: r.hasKey, from: r.open, to: r.close, skew: r.now - Date.now(), fresh: true, at: Date.now() }); queue.forEach(q => bump(q.no, q.n));
    if (first || !S.tab) { S.tab = TABS[S.role][0][0]; frame(); } else if (LIVE.includes(S.tab) && !S.open && !S.run && !typing()) draw();
  } catch (e) { if (first || e.gone) { $('nav').hidden = true; $('main').innerHTML = '<div class="load"><h2>' + esc(e.message) + '</h2><br><button class="go" id="re">மீண்டும் முயற்சி</button></div>'; $('re').onclick = () => load(true); } }
}
const WHO = { super: 'Super Admin · Chennai MIS Team', head: 'Admin', gate: 'Entry team', rm: 'Relationship Manager' };
function frame() {
  $('me').innerHTML = '<b>' + esc(S.name) + '</b>' + WHO[S.role]; const T = TABS[S.role]; $('nav').hidden = false;
  $('nav').innerHTML = T.map(t => '<button role="tab" id="t-' + t[0] + '" data-t="' + t[0] + '" aria-selected="' + (S.tab === t[0]) + '">' + t[1] + '</button>').join(''); const a = $('t-' + S.tab); $('nav').scrollLeft = a.offsetLeft - 60; draw();
}
function tab(t) { stopCam(); S.tab = t; S.open = null; $('main').innerHTML = ''; frame(); scrollTo(0, 0); }
$('nav').onclick = e => { const t = e.target.dataset.t; if (t) { tab(t); load(); } };
function draw() { $('main').classList.toggle('wide', ['msg', 'guests', 'files', 'links', 'set'].includes(S.tab)); ({ dash, mine, scan, spot, ids, msg, guests, files, links, set, like, fbk })[S.tab](); }
let beat = 0; setInterval(() => { if (S.role && !S.busy && !demo && document.visibilityState === 'visible' && (S.role !== 'rm' || ++beat % 2)) load(); }, 20000);


/* ---------- report ---------- */
function stats(G) {
  const a = G.filter(g => g.state !== 'cancelled'), c = a.filter(g => g.in > 0), sum = L => L.reduce((x, g) => x + g.in, 0), rm = {};
  a.forEach(g => { const k = g.rm || 'RM இல்லை'; rm[k] = rm[k] || { all: 0, in: 0, p: 0, nc: 0 }; rm[k].all++; if (g.nc) rm[k].nc++; if (g.in) { rm[k].in++; rm[k].p += g.in; } });
  return { all: a, came: c.sort((x, y) => y.at - x.at), pend: a.filter(g => !g.in), persons: sum(c), elite: c.filter(g => !g.spot), eliteAll: a.filter(g => !g.spot), spot: c.filter(g => g.spot), rm: Object.entries(rm).sort((x, y) => y[1].in / y[1].all - x[1].in / x[1].all || y[1].all - x[1].all), groom: c.filter(g => g.side === 'Groom').length, bride: c.filter(g => g.side === 'Bride').length };
}
const word = g => g.in ? g.in + ' பேர் வந்தார்கள்' : g.state === 'cancelled' ? 'Cancelled' : g.nc ? 'வரமாட்டார்' : 'வரவில்லை';
const row = (g, tag, x) => '<' + (tag || 'div') + ' class="g"' + (x || '') + '><b>' + esc(g.name) + '</b><span class="r ' + (g.in ? 'in' : 'pend') + '">' + word(g) + '</span><span class="mute">' + esc([id(g), g.elite, g.spot ? 'On-spot' : '', g.rm && 'RM ' + g.rm, g.nc && g.ncBy && 'சொன்னவர் ' + g.ncBy, g.paid ? '' : 'Fee not paid'].filter(Boolean).join(' · ')) + '</span><span class="mute r">' + time(g.at) + '</span></' + (tag || 'div') + '>';
function dash() {
  const s = stats(S.g), pc = s.eliteAll.length ? Math.round(100 * s.elite.length / s.eliteAll.length) : 0, slot = {}, paid = s.spot.filter(g => g.paid).length;
  s.came.forEach(g => { const d = new Date(g.at + 19800000), k = d.getUTCHours() * 2 + (d.getUTCMinutes() >= 30 ? 1 : 0); slot[k] = (slot[k] || 0) + g.in; });
  const ks = Object.keys(slot).map(Number), hrs = []; if (ks.length) for (let k = Math.max(Math.min(...ks), Math.max(...ks) - 7); k <= Math.max(...ks); k++) hrs.push([k, slot[k] || 0]); const mx = Math.max(1, ...hrs.map(h => h[1]));
  const same = (a, b) => key1(a) === key1(b), M = S.rmf ? g => same(g.rm || 'RM இல்லை', S.rmf) : () => true, F = { in: s.came.filter(M), out: s.pend.filter(g => !g.nc && M(g)), nc: s.pend.filter(g => g.nc && M(g)) }, hm = k => ((k >> 1) % 12 || 12) + (k & 1 ? ':30' : ':00');
  $('main').innerHTML = '<div class="hero"><h1>Royal Matchmaking</h1><p>Elite Families Meet · 20 Dec 2026</p><div class="n"><b id="inN">' + s.persons + '</b><span>members உள்ளே<br>' + s.came.length + ' families</span></div><div class="bar"><i style="width:' + pc + '%"></i></div><p style="margin-top:8px">அழைத்த ' + s.eliteAll.length + ' Elite clients-ல் ' + s.elite.length + ' வந்தார்கள் (' + pc + '%)</p></div>' +
    '<div class="three"><p><b>' + s.elite.length + '</b>Elite families</p><p><b>' + s.spot.length + '</b>On-spot families</p><p><b>' + s.pend.length + '</b>இன்னும் வரவில்லை</p></div>' +
    (s.groom + s.bride || s.spot.length ? '<p>' + (s.groom + s.bride ? 'வந்த profiles: மணமகன் (Groom) <b>' + s.groom + '</b> · மணமகள் (Bride) <b>' + s.bride + '</b>' : '') + (s.spot.length ? '<br>On-spot fee: Paid <b>' + paid + '</b> · Not paid <b>' + (s.spot.length - paid) + '</b>' : '') + '</p>' : '') +
    (hrs.length ? '<section><h2>எப்போது வந்தார்கள்</h2><div class="hrs">' + hrs.map(h => '<div><b>' + (h[1] || '') + '</b><i style="height:' + 72 * h[1] / mx + '%"></i>' + hm(h[0]) + '</div>').join('') + '</div></section>' : '') +
    (S.role !== 'gate' ? '<section id="rmw"><h2>RM வாரியாக</h2><p class="mute">RM பெயரைத் தொட்டால் அவருடைய list மட்டும் வரும்</p>' + s.rm.map(([k, v]) => '<button class="rm rmb" data-rm="' + esc(k) + '"><b>' + esc(k) + '</b><span>' + v.in + '/' + v.all + ' families · ' + v.p + ' பேர்' + (v.nc ? ' · <span class="pend">வரமாட்டார் ' + v.nc + '</span>' : '') + '</span><div class="t"><i style="width:' + 100 * v.in / v.all + '%"></i></div></button>').join('') + '</section>' : '') +
    '<section id="lst">' + (S.rmf ? '<div class="chip"><b>RM ' + esc(S.rmf) + '</b><button id="rmx">எல்லா RM-ம் காட்டு</button></div>' : '') + '<div class="seg"><button data-f="in" aria-pressed="' + (S.filter === 'in') + '">வந்தவர்கள் (' + F.in.length + ')</button><button data-f="out" aria-pressed="' + (S.filter === 'out') + '">வரவில்லை (' + F.out.length + ')</button><button data-f="nc" aria-pressed="' + (S.filter === 'nc') + '">வரமாட்டார் (' + F.nc.length + ')</button></div><input id="dq" type="search" autocomplete="off" placeholder="பெயர் அல்லது ID தேடு" aria-label="பெயர் அல்லது ID தேடு" value="' + esc(S.dq) + '"><div id="dl"></div></section>';
  const list = () => { $('dl').innerHTML = (flat(S.dq) ? F.in.concat(F.out, F.nc) : F[S.filter]).filter(g => hit(g, S.dq)).map(g => row(g)).join('') || '<p class="load mute">யாரும் இல்லை</p>'; }; list(); $('dq').oninput = e => { S.dq = e.target.value; list(); };
  document.querySelector('#lst .seg').onclick = e => { if (e.target.dataset.f) { S.filter = e.target.dataset.f; dash(); } };
  if ($('rmx')) $('rmx').onclick = () => { S.rmf = ''; dash(); }; if ($('rmw')) $('rmw').onclick = e => { const b = e.target.closest('[data-rm]'); if (b) { S.rmf = b.dataset.rm; S.filter = 'out'; dash(); $('lst').scrollIntoView(); } };
}

/* ---------- RM: own customers only ---------- */
const key1 = x => String(x || '').toLowerCase().replace(/[^\p{L}\p{N}]/gu, ''), flat = x => String(x || '').toLowerCase().replace(/\s/g, ''), hit = (g, q) => !flat(q) || flat([g.name, g.no, g.elite, g.cand, g.mobile || g.last4].join('|')).includes(flat(q));
const INV = { Sent: 'Invitation அனுப்பியது', Delivered: 'Invitation சேர்ந்தது', Read: 'Invitation படித்தார்', Failed: 'Invitation போகவில்லை', 'Wrong number': 'Mobile எண் தவறு' };
function mine() {
  const A = S.g.filter(g => g.state !== 'cancelled'), F = { out: A.filter(g => !g.in && !g.nc), nc: A.filter(g => g.nc), in: A.filter(g => g.in).sort((a, b) => b.at - a.at), all: A }, pc = A.length ? Math.round(100 * F.in.length / A.length) : 0;
  $('main').innerHTML = '<div class="hero"><h1>' + esc(S.name) + '</h1><p>உங்கள் customers மட்டும்</p><div class="n"><b>' + F.in.length + '</b><span>/ ' + A.length + ' families<br>வந்தார்கள்</span></div><div class="bar"><i style="width:' + pc + '%"></i></div></div>' +
    (A.length ? '' : '<p class="off">Guest list-ல் உங்கள் பெயரில் customer இல்லை. Chennai MIS Team-இடம் சொல்லவும்.</p>') +
    '<input id="mq" type="search" autocomplete="off" placeholder="பெயர், ID அல்லது mobile தேடு" aria-label="பெயர், ID அல்லது mobile தேடு" value="' + esc(S.mq) + '"><div class="seg four" id="ms">' + [['out', 'வரவில்லை'], ['in', 'வந்தவர்கள்'], ['nc', 'வரமாட்டார்'], ['all', 'எல்லாம்']].map(x => '<button data-f="' + x[0] + '" aria-pressed="' + (S.mf === x[0]) + '">' + x[1] + ' (' + F[x[0]].length + ')</button>').join('') + '</div><div id="ml"></div>';
  const list = () => {
    // A search looks through all the customers, whichever list is open.
    $('ml').innerHTML = (flat(S.mq) ? F.all : F[S.mf]).filter(g => hit(g, S.mq)).map(g => { const t = String(g.mobile || '').replace(/\D/g, ''), n = t.length === 10 ? '91' + t : t; return '<div class="mc"><div><span class="id">' + esc(id(g)) + '</span><b>' + esc(g.name) + '</b><span class="mute">' + esc([g.cand !== g.name && g.cand, g.side, g.mobile].filter(Boolean).join(' · ')) + '</span></div><div class="r">' + (g.in ? '<span class="in">✓ வந்துவிட்டார்</span><span class="mute">' + g.in + ' பேர் · ' + time(g.at) + '</span>' : g.nc ? '<span class="st Failed">வரமாட்டார்</span><span class="mute">' + esc(g.ncBy || '') + '</span>' : '<span class="pend">வரவில்லை</span><span class="mute">' + esc(INV[g.inv] || '') + '</span>') + '</div>' + (g.in ? '' : g.nc ? '<div class="btns"><button data-nc="' + esc(g.no) + '" data-v="">வருவார், மாற்று</button></div>' :  '<div class="btns">' + (n ? '<a class="btn" href="tel:+' + n + '">Call</a><a class="btn wa" target="_blank" rel="noopener" href="https://wa.me/' + n + '">WhatsApp</a>' : '') + '<button class="no" data-nc="' + esc(g.no) + '" data-v="1">வரமாட்டார்</button></div>') + (!g.in && g.code ? '<button class="inv" data-inv="' + esc(g.no) + '">Invitation + QR</button>' : '') + '</div>'; }).join('') || '<p class="load mute">யாரும் இல்லை</p>';
  }; list();
  $('mq').oninput = e => { S.mq = e.target.value; list(); }; $('ms').onclick = e => { if (e.target.dataset.f) { S.mf = e.target.dataset.f; S.mq = ''; mine(); } };
  $('ml').onclick = e => {
    const v = e.target.closest('[data-inv]'); if (v) return rmCard(S.g.find(x => x.no === v.dataset.inv));
    const b = e.target.closest('[data-nc]'); if (!b) return; const g = S.g.find(x => x.no === b.dataset.nc), on = !!b.dataset.v; if (!g) return;
    const go = () => busy(b, async () => { await call('nc', { no: g.no, on }); g.nc = on; g.ncBy = on ? S.name : ''; toast(on ? g.name + ': வரமாட்டார் என்று பதிவானது' : g.name + ': மாற்றியாச்சு'); if (S.tab === 'mine') mine(); });
    on ? sure('வரமாட்டாரா?', g.name + ' · ' + id(g), 'ஆம், வரமாட்டார்', go) : go();
  };
}
/* side by side: the customer, and next to it each chosen profile with its RM */
const pair = (x, del) => '<div class="pair"><div><span class="id">' + esc(id(x.g)) + '</span><b>' + esc(nm(x.g)) + '</b>' + (S.role === 'rm' ? '' : '<span class="rmn">RM ' + esc(x.g.rm || 'இல்லை') + '</span>') + '</div><div>' + x.to.map(y => '<p><b>' + esc(nm(y.g)) + '</b><span class="mute">' + esc(id(y.g)) + '</span>' + how(y.p) + '<span class="rmn">RM ' + esc(y.g.rm || 'இல்லை') + '</span>' + (del ? '<button data-x="' + esc(x.g.no + '>' + y.g.no) + '">நீக்கு</button>' : '') + '</p>').join('') + '</div></div>', pairs = (L, del) => L.length ? '<div class="pair hd"><div>' + (S.role === 'rm' ? 'உங்கள் customer' : 'Customer') + '</div><div>Interested profile + RM</div></div>' + L.map(x => pair(x, del)).join('') : '';
const rmOf = g => g.rm || 'RM இல்லை', rmSel = (i, t, v, L) => '<label>' + t + '<select id="' + i + '"><option value="">எல்லா RM-ம்</option>' + [...new Map(L.map(n => [key1(n), n])).values()].sort().map(n => '<option' + (key1(n) === key1(v) ? ' selected' : '') + '>' + esc(n) + '</option>').join('') + '</select></label>';
/* RM filters: whose customer chose, and whose customer was chosen */
function sift() {
  const G = new Map(S.pro.concat(S.g).map(g => [g.no, g])), P = S.picks.filter(p => G.has(p.f) && G.has(p.t)), a = p => rmOf(G.get(p.f)), b = p => rmOf(G.get(p.t));
  if (S.cf && !P.some(p => key1(a(p)) === key1(S.cf))) S.cf = ''; if (S.rf && !P.some(p => key1(b(p)) === key1(S.rf))) S.rf = '';
  return { P: P.filter(p => (!S.cf || key1(a(p)) === key1(S.cf)) && (!S.rf || key1(b(p)) === key1(S.rf))), box: '<div class="two fl">' + (S.role === 'rm' ? '' : rmSel('f1', 'Customer-ன் RM', S.cf, P.map(a))) + rmSel('f2', 'Interested profile-ன் RM', S.rf, P.map(b)) + '</div>' };
}
function onSift(go) { if ($('f1')) $('f1').onchange = e => { S.cf = e.target.value; e.target.blur(); go(); }; $('f2').onchange = e => { S.rf = e.target.value; e.target.blur(); go(); }; }
function mylikes() {
  const { P, box } = sift(), K = liked(P);
  $('main').innerHTML = '<div class="hero"><h1>Interested profiles</h1><p>உங்கள் customers தேர்வு செய்தவை</p><div class="n"><b>' + P.length + '</b><span>தேர்வுகள்<br>' + K.from.length + ' customers தேர்வு செய்தார்கள்</span></div></div>' + box + '<div>' + (pairs(K.from) || '<p class="load mute">இன்னும் யாரும் தேர்வு செய்யவில்லை</p>') + '</div>'; onSift(mylikes);
}

/* ---------- interested profiles ---------- */
function liked(P = S.picks) {
  const G = new Map(S.pro.concat(S.g).map(g => [g.no, g])), to = new Map(), from = new Map(), seen = new Set(), mutual = [], has = new Set(P.map(p => p.f + '>' + p.t));
  P.forEach(p => { const a = G.get(p.f), b = G.get(p.t); if (!a || !b) return; if (!to.has(b.no)) to.set(b.no, { g: b, by: [] }); to.get(b.no).by.push({ g: a, p }); if (!from.has(a.no)) from.set(a.no, { g: a, to: [] }); from.get(a.no).to.push({ g: b, p }); if (has.has(p.t + '>' + p.f) && !seen.has(p.t + '>' + p.f)) { seen.add(p.f + '>' + p.t); mutual.push([a, b]); } });
  return { to: [...to.values()].sort((x, y) => y.by.length - x.by.length), from: [...from.values()].sort((x, y) => y.to.length - x.to.length), mutual };
}
const about = g => esc([id(g), g.side, g.age && g.age + ' வயது', g.edu, g.job, g.city, g.rm && 'RM ' + g.rm].filter(Boolean).join(' · ')), how = p => p.s === 'Link' ? '' : ' <span class="st">' + (p.s === 'Paper form' ? 'Print form' : 'Form QR') + '</span>';
function like() {
  if (S.role === 'rm') return mylikes();
  const { P, box } = sift(), K = liked(P), n = S.now = Date.now() + (S.skew || 0), ph = S.from && n < S.from ? 'Link திறக்கும் நேரம்: ' + full(S.from) : S.to && n >= S.to ? 'தேர்வு முடிந்தது' : 'தேர்வு இப்போது நடக்கிறது';
  const B = S.lf === 'top' ? K.to.map(x => '<div class="big3"><b>' + x.by.length + '</b><strong>' + esc(nm(x.g)) + '</strong><div class="mute">' + about(x.g) + '</div><details style="grid-column:2"><summary>தேர்வு செய்தவர்கள் (' + x.by.length + ')</summary>' + x.by.map(y => '<p class="who"><b>' + esc(nm(y.g)) + '</b>' + how(y.p) + '<br><span class="mute">' + about(y.g) + ' · ' + time(y.p.at) + '</span></p>').join('') + '</details></div>')
    : S.lf === 'who' ? [pairs(K.from, S.role === 'super')]
    : K.mutual.map(([a, b]) => '<div class="lk"><strong>' + esc(nm(a)) + ' ♥ ' + esc(nm(b)) + '</strong><span class="mute">' + about(a) + '</span><span class="mute">' + about(b) + '</span></div>');
  $('main').innerHTML = '<div class="hero"><h1>Interested profiles</h1><p>' + ph + '</p><div class="n"><b>' + P.length + '</b><span>தேர்வுகள்<br>' + K.from.length + ' families தேர்வு செய்தார்கள்</span></div></div><div class="three"><p><b>' + K.to.length + '</b>தேர்வான profiles</p><p><b>' + K.mutual.length + '</b>இருவருக்கும் interest</p><p><b>' + (K.to[0] ? K.to[0].by.length : 0) + '</b>அதிகபட்சம் ஒருவருக்கு</p></div>' +
    (S.role === 'super' ? '<div class="step"><h2>Print form-ல் tick செய்ததைப் பதிவு செய்</h2><label>Guest ID<input id="pa" autocomplete="off" placeholder="RD 101"></label><label>Tick செய்த IDs <small>இடைவெளி அல்லது comma விட்டு</small><input id="pb" autocomplete="off" placeholder="RD105, RD112, 118"></label><button class="go" id="pg">பதிவு செய்</button></div>' : '') +
    box + '<div class="seg" id="ls">' + [['who', 'யார் யாரை'], ['top', 'அதிகம் தேர்வானவை'], ['both', 'இருவரும்']].map(x => '<button data-l="' + x[0] + '" aria-pressed="' + (S.lf === x[0]) + '">' + x[1] + '</button>').join('') + '</div><div id="lb">' + (B.join('') || '<p class="load mute">இன்னும் இல்லை</p>') + '</div>';
  onSift(like); $('ls').onclick = e => { if (e.target.dataset.l) { S.lf = e.target.dataset.l; like(); } };
  $('lb').onclick = e => { const x = e.target.dataset.x; if (x) sure('இந்தத் தேர்வை நீக்கவா?', x.split('>').map(no).join(' → '), 'ஆம், நீக்கு', async () => { const [f, t] = x.split('>'); try { await call('unpick', { f, t }); await load(); } catch (er) { toast(er.message); } }); };
  if ($('pg')) $('pg').onclick = e => busy(e.target, async () => { const to = $('pb').value.split(/[,;\n]+|\s+(?=[A-Za-z]*\d)/).map(x => x.trim()).filter(x => /\d/.test(x)); if (!$('pa').value.trim() || !to.length) return toast('Guest ID-யும் tick செய்த IDs-ம் போடவும்'); const r = await call('paper', { no: $('pa').value, to }); toast(r.name + ': ' + r.n + ' பதிவானது' + (r.bad.length ? '. கிடைக்காத IDs: ' + r.bad.join(', ') : '')); $('pa').value = ''; $('pb').value = r.bad.join(', '); $('pa').blur(); $('pb').blur(); if (!r.bad.length) await load(); });
}

/* ---------- feedback ---------- */
function fbk() {
  const a = S.fb.filter(f => f.rating), av = a.length ? a.reduce((x, f) => x + f.rating, 0) / a.length : 0, W = ['', 'சரியில்லை', 'பரவாயில்லை', 'நன்று', 'மிக நன்று', 'அருமை'], box = (t, k) => { const L = S.fb.filter(f => f[k]); return '<section><h2>' + t + ' (' + L.length + ')</h2>' + (L.map(f => '<div class="q">' + esc(f[k]) + '<br><span class="mute">' + esc(f.name + ' · ' + no(f.no)) + '</span></div>').join('') || '<p class="mute">இன்னும் இல்லை</p>') + '</section>'; };
  $('main').innerHTML = '<div class="hero"><h1>Feedback</h1><p>' + S.fb.length + ' families பதில் கொடுத்தார்கள்</p><div class="n"><b>' + (av ? av.toFixed(1) : '–') + '</b><span>5-க்கு<br>சராசரி மதிப்பெண்</span></div></div><section>' + [5, 4, 3, 2, 1].map(n => { const c = a.filter(f => f.rating === n).length; return '<div class="rm"><b>' + '★'.repeat(n) + ' ' + W[n] + '</b><span>' + c + '</span><div class="t"><i style="width:' + (a.length ? 100 * c / a.length : 0) + '%"></i></div></div>'; }).join('') + '</section>' + '<section><h2>Elite membership தொடர்வார்களா?</h2>' + [['Yes', 'ஆம், தொடர்கிறேன்'], ['Maybe', 'யோசித்துச் சொல்கிறேன்'], ['No', 'இல்லை']].map(m => { const L = S.fb.filter(f => f.member === m[0]), all = S.fb.filter(f => f.member).length; return '<details><summary><span class="rm" style="flex:1"><b>' + m[1] + '</b><span>' + L.length + '</span><span class="t"><i style="width:' + (all ? 100 * L.length / all : 0) + '%"></i></span></span></summary>' + L.map(f => '<p class="who">' + esc(no(f.no) + ' ' + f.name) + '</p>').join('') + '</details>'; }).join('') + '</section>' + box('என்ன குறை', 'bad') + box('பிடித்தது', 'good');
}

/* ---------- messages: send, status, schedule ---------- */
const KIND = { invite: ['1. Invitation', 'Event-க்கு முன். QR-ம் profiles link-ம் சேர்ந்து போகும்'], welcome: ['2. Welcome + profiles link', 'உள்ளே வந்த உடனே போகும்'], thanks: ['3. நன்றி + feedback form', 'Meeting முடிந்ததும், வந்தவர்களுக்கு மட்டும்'] };
const at = k => ({ invite: 'Invite At', welcome: 'Welcome At', thanks: 'Thanks At' })[k];
function msg() {
  const now = Date.now() + (S.skew || 0), ph = S.from && now < S.from ? 'Link இன்னும் திறக்கவில்லை' : S.to && now >= S.to ? 'Link மூடப்பட்டது, feedback form காட்டும்' : 'Profiles link திறந்துள்ளது';
  const card = k => {
    const n = { Sent: 0, Delivered: 0, Read: 0, bad: 0, go: 0 }, bad = []; S.g.forEach(g => { const m = g.ms[k], s = m[0]; if (n[s] !== undefined) n[s]++; else if (s === 'Sending') n.go++; else if (s) { n.bad++; bad.push(g); } });
    const all = n.Sent + n.Delivered + n.Read, t = S.set[at(k)] || '', left = S.due[k] || 0;
    return '<div class="step"><div><h2>' + KIND[k][0] + '</h2><p class="mute">' + KIND[k][1] + '</p></div><div class="nums5"><p><b>' + left + '</b>மீதி</p><p><b>' + all + '</b>அனுப்பியது</p><p><b>' + (n.Delivered + n.Read) + '</b>சேர்ந்தது</p><p><b>' + n.Read + '</b>படித்தது</p><p class="' + (n.bad ? 'bad' : '') + '"><b>' + n.bad + '</b>Failed</p></div>' + (S.why[k] ? '<p class="pend">' + esc(S.why[k]) + '</p>' : '') +
      (k === 'invite' ? '<button data-a="cards">பெயருடன் invitation படம் தயார் செய் (' + need().length + ')</button>' : '') + '<button class="go" data-a="send" data-k="' + k + '"' + (left && !S.why[k] ? '' : ' disabled') + '>இப்போது அனுப்பு (' + left + ')</button>' + (k === 'invite' && !left ? '<p class="off">' + why0(all, bad) + '</p>' : '') +
      (k === 'welcome' ? '<label class="ck"><input type="checkbox" data-a="auto"' + (/^yes$/i.test(S.set['Welcome Auto']) ? ' checked' : '') + '><span>Entry போட்ட உடனே தானாக அனுப்பு</span></label>' : '') + '<label>' + (k === 'welcome' ? 'இந்த நேரத்துக்கு முன் அனுப்ப வேண்டாம் <small>காலி என்றால் entry போட்ட உடனே</small>' : 'Schedule: இந்த நேரத்தில் தானாக அனுப்பு <small>காலி என்றால் button மூலம் மட்டும்</small>') + '<input type="datetime-local" id="at-' + k + '" value="' + esc(t) + '"></label><button data-a="time" data-k="' + k + '">நேரத்தை save செய்</button>' +
      (bad.length ? '<details><summary>Failed பட்டியல் (' + bad.length + ')</summary>' + bad.map(g => '<p class="who"><b>' + esc(g.name) + '</b> ' + esc(no(g.no)) + '<br><span class="mute">' + esc(g.ms[k][0] + (g.ms[k][2] ? ': ' + g.ms[k][2] : '')) + '</span></p>').join('') + '<button data-a="retry" data-k="' + k + '">Failed-ஐ மீண்டும் அனுப்பத் தயார் செய்</button></details>' : '') + '</div>';
  };
  $('main').innerHTML = '<div class="hero"><h1>Super Admin Console</h1><p>Sharif · Chennai MIS Team</p></div><div class="btns"><button class="gold" id="sr">Status பார்</button></div><p id="prog" role="status">' + (S.run || 'கடைசியாகப் பார்த்தது ' + time(S.at)) + '</p><div class="cols">' + card('invite') + card('welcome') + '<div class="step"><div><h2>Interested profiles link</h2><p class="mute">' + ph + '</p></div><label>Meeting தொடக்கம் <small>இந்த நேரத்தில் link திறக்கும், அதுவரை timer ஓடும்</small><input type="datetime-local" id="w1" value="' + esc(S.set['Meeting Start']) + '"></label><label>Meeting முடிவு <small>இதன் பிறகு feedback form காட்டும்</small><input type="datetime-local" id="w2" value="' + esc(S.set['Meeting End']) + '"></label><button data-a="win">நேரத்தை save செய்</button><div class="btns"><button class="go" data-a="open">இப்போதே திற</button><button data-a="shut">இப்போதே மூடு</button></div></div>' + card('thanks') + '</div>';
  $('sr').onclick = e => busy(e.target, async () => { $('prog').textContent = 'Status எடுக்கிறது…'; await load(); msg(); toast('Status update ஆனது'); });
  $('main').onclick = null; $('main').querySelectorAll('[data-a]').forEach(b => { const a = b.dataset.a, k = b.dataset.k; b[b.type === 'checkbox' ? 'onchange' : 'onclick'] = () => ({ send: () => sure((S.due[k] || 0) + ' families-க்கு அனுப்பவா?', KIND[k][0], 'ஆம், அனுப்பு', () => send(k)), cards: () => busy(b, cards), auto: () => put({ 'Welcome Auto': b.checked ? 'Yes' : 'No' }), retry: () => busy(b, async () => { const r = await call('retry', { kind: k }); toast(r.n + ' பேர் மீண்டும் "மீதி"-க்கு வந்தார்கள்'); await load(); msg(); }),
    time: () => { const v = $('at-' + k).value, go = () => busy(b, async () => { if (v && k === 'invite' && need().length) await cards(); await put({ [at(k)]: v }); }); if (v && k !== 'welcome' && new Date(v + ':00+05:30') <= now) sure('இந்த நேரம் முடிந்துவிட்டது', 'Save செய்தால் 5 நிமிடத்துக்குள் ' + (S.due[k] || 0) + ' பேருக்குப் போகும்', 'ஆம்', go); else go(); },
    win: () => { if ($('w1').value && $('w2').value && $('w1').value >= $('w2').value) return toast('முடிவு நேரம் தொடக்கத்துக்குப் பிறகு இருக்க வேண்டும்'); put({ 'Meeting Start': $('w1').value, 'Meeting End': $('w2').value }); },
    open: () => sure('Profiles link-ஐ இப்போதே திறக்கவா?', 'உள்ளே வந்த எல்லா guests-க்கும் profiles தெரியும்', 'ஆம், திற', () => { const o = { 'Meeting Start': local(now - 60000) }; if (!S.to || S.to <= now) o['Meeting End'] = local(now + 6 * 3600000); put(o); }), shut: () => sure('Link-ஐ இப்போதே மூடவா?', 'இனி guests தேர்வு செய்ய முடியாது. Feedback form காட்டும்', 'ஆம், மூடு', () => put(Object.assign({ 'Meeting End': local(now - 60000) }, S.from >= now - 60000 ? { 'Meeting Start': local(now - 120000) } : {}))) })[a](); });
}
/* the send button is grey: what to do about it */
function why0(sent, bad) {
  const E = S.g.filter(g => !g.spot && g.state !== 'cancelled'), w = bad.filter(g => g.ms.invite[0] === 'Wrong number').length, f = bad.length - w;
  if (!E.length) return 'Guest list இன்னும் இல்லை. <b>Import / Export</b>-ல் Excel upload செய்யவும், அல்லது <b>Guests</b>-ல் "+ புதிய guest சேர்" தொடவும். On-spot-ல் சேர்த்தவர்களுக்கு invitation போகாது.';
  return [sent ? sent + ' பேருக்கு ஏற்கெனவே அனுப்பியாச்சு.' : '', f ? f + ' பேருக்கு போகவில்லை. கீழே Failed பட்டியலில் காரணம் பார்த்து, "மீண்டும் அனுப்பத் தயார் செய்" தொடவும்.' : '', w ? w + ' பேருக்கு mobile எண் தவறு. Guests-ல் அவர் பெயரைத் தொட்டு எண்ணைத் திருத்தவும்.' : ''].filter(Boolean).join(' ') || 'அனுப்ப யாரும் இல்லை.';
}
async function put(o) { try { await call('save', { set: o }); toast('Save ஆனது'); await load(); if (['msg', 'set'].includes(S.tab)) draw(); } catch (e) { toast(e.message); } }
/* pictures made with the present design; one made earlier is made again before it is sent */
let made = {}; try { made = JSON.parse(mem.get('design2') || '{}'); } catch (e) {}
const need = () => S.g.filter(g => g.code && !g.spot && !(g.card && (demo || made[g.gk])) && !/^(Sent|Delivered|Read)$/.test(g.ms.invite[0]) && g.state !== 'cancelled');
/* the full invitation with the name and QR, stored so that WhatsApp can fetch it */
async function card1(g, c = document.createElement('canvas')) { await INVITE.draw(c, g); await call('card', { no: g.no, jpg: c.toDataURL('image/jpeg', .85).split(',')[1] }, 60000); g.card = true; if (!demo) { made[g.gk] = 1; mem.set('design2', JSON.stringify(made)); } }
async function cards() {
  const L = need(), c = document.createElement('canvas'); let i = 0; if (!L.length) return toast('எல்லோருக்கும் தயார்');
  try { for (const g of L) { S.run = 'Invitation தயாராகிறது: ' + i + ' / ' + L.length; if ($('prog')) $('prog').textContent = S.run; await card1(g, c); i++; } toast(i + ' invitation தயார்'); } finally { S.run = ''; await load(); if (S.tab === 'msg') msg(); }
}
async function send(k, qrOnly) {
  // Without the picture only the bare QR would go, so the pictures are made first.
  if (k === 'invite' && !qrOnly && need().length) try { await cards(); } catch (e) { return sure('Invitation படம் தயாராகவில்லை', e.message, 'QR மட்டும் அனுப்பு', () => send(k, true)); }
  let sent = 0, bad = 0, why = ''; const all = S.due[k];
  try {
    for (;;) { S.run = 'அனுப்புகிறது: ' + sent + ' / ' + all + (bad ? ', failed ' + bad : '') + '. இந்தப் பக்கத்தை மூட வேண்டாம்.'; if ($('prog')) $('prog').textContent = S.run; const r = await call('batch', { kind: k }, 90000); sent += r.sent; bad += r.failed; why = r.error || why; if (!r.left || r.failed > 2) break; if (r.busy || !(r.sent + r.failed)) await new Promise(x => setTimeout(x, 5000)); }
  } catch (e) { why = e.message; }
  S.run = ''; await load(); if (S.tab === 'msg') { msg(); $('prog').textContent = sent + ' அனுப்பியது' + (bad ? ', ' + bad + ' failed' : '') + (why ? '. Error: ' + why : ''); }
}
function sure(t, s, y, yes) { paint('wait', t, s, '<button id="y">' + y + '</button><button class="gh" id="cl">வேண்டாம்</button>'); $('y').onclick = () => { hide(); yes(); }; $('cl').onclick = hide; }

/* ---------- guests (console) ---------- */
const glink = g => S.base ? S.base + g.gk : '', wtext = g => 'Dear ' + polite(g) + ', your entry for Royal Matchmaking - Elite Families Meet is confirmed.\n\nEntry Number: ' + g.no + '\nSunday, 20 December 2026, 9:30 AM\nThe Residency Towers, Ballroom 1, T.Nagar, Chennai\n\nYour interested profiles link (opens when the meeting starts):\n' + glink(g) + '\n\nTeam Dream Alliance', wa = g => 'https://wa.me/' + (!g.mobile ? '' : g.mobile.length === 10 ? '91' + g.mobile : g.mobile.replace(/\D/g, '')) + '?text=' + encodeURIComponent(wtext(g));
function guests() {
  if (S.open) return guest(S.g.find(g => g.no === S.open) || S.g[0]); const miss = S.g.filter(g => !g.spot && (!g.side || !g.age || !g.job)).length;
  $('main').innerHTML = '<h1>Guests (' + S.g.length + ')</h1>' + (miss ? '<p class="off">' + miss + ' பேருக்கு Groom/Bride, வயது அல்லது வேலை இல்லை. Profiles பக்கத்தில் அவை தெரியாது. Import / Export-ல் Excel மூலம் நிரப்பலாம்.</p>' : '') + '<details class="step" id="ad"><summary>+ புதிய guest சேர்</summary><form id="af"><label>பெயர்<input id="a1" required maxlength="60" autocomplete="off"></label><div class="two"><label>WhatsApp எண்<input id="a2" type="tel" required autocomplete="off"></label><label>RD ID <small>காலி என்றால் புதிய எண்</small><input id="a3" autocomplete="off" placeholder="RD101"></label></div><label>RM<input id="a4" list="rmL" autocomplete="off"></label><datalist id="rmL">' + S.rms.map(r => '<option value="' + esc(r) + '">').join('') + '</datalist><button class="go">சேர்</button></form></details><label>பெயர், ID அல்லது mobile<input id="q" type="search" autocomplete="off"></label><div id="l"></div>';
  $('af').onsubmit = e => { e.preventDefault(); busy(e.submitter || e.target.lastChild, async () => { const v = i => $('a' + i).value.trim(), m = v(2).replace(/\D/g, ''); if (m.length < 10) return toast('WhatsApp எண் சரியாக இல்லை'); const r = await call('imp', { rows: [['Receipt No', 'Customer Name', 'Mobile', 'RM', 'Paid'], [v(3), v(1), v(2), v(4), 'Yes']] }, 60000); toast(r.bad.length ? 'சேர்ந்தார், ஆனால் mobile எண் தவறு' : r.added ? v(1) + ' சேர்ந்தார். Messages-ல் invitation அனுப்பலாம்.' : 'இவர் ஏற்கெனவே list-ல் இருக்கிறார்'); await load(); if (S.tab === 'guests' && !S.open) guests(); }); };
  const go = () => { const q = $('q').value.trim().toLowerCase().replace(/\s/g, ''); $('l').innerHTML = S.g.filter(g => !q || (g.name + g.no + g.elite + g.cand + g.mobile).toLowerCase().replace(/\s/g, '').includes(q)).map(g => '<button class="g" data-k="' + esc(g.no) + '"><b>' + esc(g.name) + '</b><span class="r">' + (g.ms.invite[0] ? '<span class="st ' + esc(g.ms.invite[0].split(' ')[0]) + '">' + esc(g.ms.invite[0]) + '</span>' : '<span class="mute">Invite மீதி</span>') + '</span><span class="mute">' + esc([id(g), g.elite, g.mobile, g.side].filter(Boolean).join(' · ')) + '</span><span class="mute r">' + (g.in ? g.in + ' பேர் ' + time(g.at) : '') + '</span></button>').join('') || '<p class="load">இல்லை</p>'; };
  $('q').oninput = go; go(); $('l').onclick = e => { const b = e.target.closest('button'); if (b) { S.open = b.dataset.k; guests(); scrollTo(0, 0); } };
}
/* the full invitation picture, to any WhatsApp chat; on a computer it is downloaded */
function shareCard(g, cv) {
  cv.toBlob(async b => {
    const f = new File([b], g.no + ' Elite Meet invitation.jpg', { type: 'image/jpeg' });
    try { if (navigator.canShare && navigator.canShare({ files: [f] })) return await navigator.share({ files: [f], text: wtext(g) }); } catch (e) { if (e.name === 'AbortError') return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = f.name; a.click(); toast('படம் download ஆனது');
  }, 'image/jpeg', .92);
}
/* RM: the own customer's invitation */
async function rmCard(g) {
  paint('wait', g.name, id(g), '<canvas id="rc"></canvas><button id="rs">Invitation படத்தை share செய்</button><a class="btn wa" target="_blank" rel="noopener" href="' + esc(wa(g)) + '">WhatsApp-ல் link அனுப்பு</a><button class="gh" id="cl">Close</button>');
  $('cl').onclick = hide; $('rs').disabled = true; try { await INVITE.draw($('rc'), g); $('rs').disabled = false; $('rs').onclick = () => shareCard(g, $('rc')); } catch (e) { toast('Invitation படம் திறக்கவில்லை'); }
}
async function guest(g) {
  const F = [['Name', 'பெயர்', g.name], ['Elite ID', 'Elite ID', g.elite], ['Mobile', 'WhatsApp எண்', g.mobile], ['Candidate Name', 'மணமகன் / மணமகள் பெயர்', g.cand], ['Age', 'வயது', g.age], ['Education', 'படிப்பு', g.edu], ['Occupation', 'வேலை', g.job], ['City', 'ஊர்', g.city], ['RM', 'RM பெயர் <small>RM link-ல் உள்ள அதே பெயர்</small>', g.rm]];
  $('main').innerHTML = '<button id="bk">← எல்லா guests</button><div class="cols"><div style="display:grid;gap:10px"><canvas id="pass"></canvas><button class="go" id="sh">Invitation படத்தை share செய்</button><a class="btn wa" target="_blank" rel="noopener" href="' + esc(wa(g)) + '">WhatsApp-ல் link அனுப்பு</a><button id="cpy">Link copy செய்</button></div><div style="display:grid;gap:16px;align-content:start"><div class="step"><h2>API மூலம் அனுப்பு</h2>' + Object.keys(KIND).map(k => '<div class="g" style="border:0;padding:4px 0"><b>' + KIND[k][0].slice(3) + '</b><button data-s="' + k + '" style="width:auto">அனுப்பு</button><span class="mute">' + esc(g.ms[k][0] ? g.ms[k][0] + ' ' + full(g.ms[k][1]) + ' ' + g.ms[k][2] : 'அனுப்பவில்லை') + '</span></div>').join('') + '</div><form class="step" id="ed"><h2>விவரங்கள்</h2><label>மரியாதைச் சொல்<select id="et">' + topt(g.title) + '</select></label>' + F.map((f, i) => '<label>' + f[1] + '<input id="e' + i + '" value="' + esc(f[2]) + '" autocomplete="off"></label>').join('') + '<label>Groom / Bride<select id="es"><option value=""></option><option' + (g.side === 'Groom' ? ' selected' : '') + '>Groom</option><option' + (g.side === 'Bride' ? ' selected' : '') + '>Bride</option></select></label><label class="ck"><input type="checkbox" id="ew"' + (g.show ? ' checked' : '') + '><span>Profile-ஐ மற்ற families-க்குக் காட்டு</span></label><label class="ck"><input type="checkbox" id="ep"' + (g.paid ? ' checked' : '') + '><span>Fee paid</span></label><button class="go">Save</button></form></div></div>';
  $('bk').onclick = () => { S.open = null; guests(); }; $('cpy').onclick = () => glink(g) ? copy(glink(g)) : toast('Web App URL முதலில் தேவை');
  $('main').querySelectorAll('[data-s]').forEach(b => b.onclick = () => sure('மீண்டும் உறுதி', g.name + '-க்கு ' + KIND[b.dataset.s][0].slice(3) + ' அனுப்பவா?', 'ஆம், அனுப்பு', () => busy(b, async () => { if (b.dataset.s === 'invite') { toast('Invitation படம் தயாராகிறது…'); await card1(g); } await call('sendOne', { no: g.no, kind: b.dataset.s }, 60000); toast('அனுப்பப்பட்டது'); await load(); if (S.open === g.no) guests(); })));
  $('ed').onsubmit = e => { e.preventDefault(); busy(e.submitter || e.target.lastChild, async () => { const f = { Title: $('et').value, 'Groom/Bride': $('es').value, 'Show Profile': $('ew').checked ? 'Yes' : 'No', Paid: $('ep').checked ? 'Yes' : 'No' }; F.forEach((x, i) => { f[x[0]] = $('e' + i).value; }); await call('edit', { no: g.no, f }); toast('Save ஆனது'); await load(); }); };
  try { await INVITE.draw($('pass'), g); } catch (e) { return toast('Invitation படம் திறக்கவில்லை'); }
  $('sh').onclick = () => shareCard(g, $('pass'));
}

/* ---------- import / export ---------- */
function files() {
  const job = (t, d, i, c) => '<button id="' + i + '" class="' + (c || '') + '">' + t + '</button>' + (d ? '<p class="mute">' + d + '</p>' : '');
  $('main').innerHTML = '<h1>Import / Export</h1><div class="cols"><div class="step"><h2>Guest list import</h2>' + job('1. Sample Excel download', 'எந்த columns தேவை என்பது அதிலேயே உள்ளது', 'x1', 'gold') + '<label class="file" style="color:#fff;background:var(--grad)">2. நிரப்பிய Excel-ஐ upload செய்<input id="xf" type="file" accept=".xlsx,.csv" aria-label="Upload Excel"></label><details><summary>அல்லது Excel-லிருந்து copy செய்து paste</summary><textarea id="xp" rows="5" aria-label="Paste from Excel"></textarea><br><button id="xg" style="margin-top:8px">Import செய்</button></details><p class="mute">அதே ID மீண்டும் வந்தால் இரண்டாவது முறை சேராது. காலியாக இருந்த விவரங்கள் மட்டும் நிரம்பும்.</p><div id="xr" role="status"></div></div><div style="display:grid;gap:16px;align-content:start"><div class="step"><h2>Export: Excel</h2>' + job('முழு report Excel', 'Guests, entry, interested, mutual, feedback எல்லாம் தனித்தனி sheet-ல்', 'x2', 'go') + '</div><div class="step"><h2>Print / PDF</h2>' + job('Entry register', '', 'p1') + job('Interested profiles report', '', 'p2') + job('Feedback report', '', 'p3') + job('Hall-க்கான print form (tick + QR)', 'Print window-ல் Printer அல்லது "Save as PDF" தேர்வு செய்யவும்', 'p4', 'gold') + '</div></div></div>';
  const on = (i, f) => { $(i).onclick = e => busy(e.target, async () => { if (window.NO_FILES) return toast('இந்த demo-வில் file download, print இல்லை. உண்மையான பக்கத்தில் வேலை செய்யும்.'); if (i !== 'x1') await load(); await f(liked(), stats(S.g)); }); };
  on('x1', () => OUT.sample()); on('x2', (K, s) => OUT.all(S, s, K)); on('p1', (K, s) => OUT.register(S, s)); on('p2', K => OUT.likes(S, K)); on('p3', () => OUT.fb(S)); on('p4', () => OUT.form(S, S.form));
  const imp = async rows => {
    if (!rows.length) return toast('Data இல்லை'); $('xr').innerHTML = 'Import ஆகிறது…';
    try { const r = await call('imp', { rows }, 90000);
      // "Show Profile" = No in the file: that family is not shown on other guests' phones
      const h = rows.findIndex(x => x.some(y => /^show profile$/i.test(String(y).trim()))), hide1 = []; if (h >= 0) { const c = rows[h].findIndex(y => /^show profile$/i.test(String(y).trim())), n = rows[h].findIndex(y => /^(receipt|entry)/i.test(String(y).trim())); for (const x of rows.slice(h + 1)) if (n >= 0 && /^no$/i.test(String(x[c]).trim()) && x[n]) { $('xr').textContent = 'Profile மறைக்கிறது: ' + x[n]; const go = () => call('edit', { no: String(x[n]).trim(), f: { 'Show Profile': 'No' } }, 45000); await go().catch(go); hide1.push(String(x[n]).trim()); } } $('xr').innerHTML = '<p class="in">' + r.added + ' புதிய guests சேர்ந்தார்கள்</p><p>ஏற்கெனவே இருந்தவர்கள் ' + r.same + ', அதில் விவரம் நிரம்பியது ' + r.filled + '</p><p class="mute">கண்டுபிடித்த columns: ' + esc(r.found.join(', ')) + '</p>' + (hide1.length ? '<p>மற்ற guests-க்கு profile காட்டாதவை (' + hide1.length + '): ' + esc(hide1.join(', ')) + '</p>' : '') + (r.bad.length ? '<p class="pend">Mobile எண் தவறு (' + r.bad.length + '): ' + esc(r.bad.slice(0, 20).join(', ')) + '</p>' : '') + (r.dup.length ? '<p class="pend">ஒரே mobile இரண்டு பேருக்கு: ' + esc(r.dup.slice(0, 20).join(', ')) + '</p>' : ''); load(); } catch (e) { $('xr').innerHTML = '<p class="pend">' + esc(e.message) + '</p>'; }
  };
  $('xf').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (f) try { $('xr').textContent = 'File படிக்கிறது…'; await imp(await OUT.open(f)); } catch (x) { $('xr').innerHTML = '<p class="pend">' + esc(x.message) + '</p>'; } }; $('xg').onclick = e => busy(e.target, () => imp(OUT.rows($('xp').value)));
}

/* ---------- links ---------- */
function links() {
  const one = (n, r, u, x) => '<div class="lk"><div style="display:flex;justify-content:space-between;gap:10px;align-items:baseline"><b>' + esc(n) + '</b><span class="mute">' + esc(r) + '</span></div><span class="url">' + esc(u || 'Link இல்லை') + '</span><div class="btns"><button data-c="' + esc(u) + '">Copy</button><a class="btn wa" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent('Royal Matchmaking - Elite Families Meet\n' + n + ':\n' + u) + '">WhatsApp-ல் அனுப்பு</a>' + (x || '') + '</div></div>', R = { 'Super Admin': 'Super Admin', Head: 'Admin report', Gate: 'Gate: scan, ID, on-spot', RM: 'RM' }, cnt = n => S.g.filter(g => key1(g.rm) === key1(n)).length, noRm = S.g.filter(g => !g.rm).length, left = S.rms.filter(x => !S.links.some(l => l.role === 'RM' && key1(l.name) === key1(x))).length;
  $('main').innerHTML = '<h1>Links</h1><p>Password இல்லை. Link யாரிடம் இருக்கிறதோ அவர்கள் திறக்கலாம். அதனால் சரியான நபருக்கு மட்டும் அனுப்புங்கள், <b>Super Admin link-ஐ யாருக்கும் தர வேண்டாம்</b>.</p><div class="cols"><div>' + S.links.map(l => one(l.name, R[l.role] + (l.role === 'RM' ? ' · ' + cnt(l.name) + ' customers' : '') + (l.on ? '' : ' · நிறுத்தப்பட்டது'), l.link, l.role === 'Super Admin' ? '' : (l.role === 'RM' ? '' : '<button data-r="' + l.row + '" data-w="' + esc(l.name) + '">பெயர் மாற்று</button>') + '<button data-o="' + l.row + '" data-v="' + (l.on ? '' : 1) + '">' + (l.on ? 'நிறுத்து' : 'மீண்டும் on') + '</button><button data-n="' + l.row + '">புதிய link</button>')).join('') + '</div><div><div class="step" style="margin-bottom:16px"><h2>RM links</h2><p>Guest list-ல் உள்ள ஒவ்வொரு RM-க்கும் தனி link. அவர் customers மட்டும் தெரியும்.</p><button class="go" id="rl"' + (left ? '' : ' disabled') + '>' + (left ? left + ' RM-க்கு link உருவாக்கு' : S.rms.length ? 'எல்லா RM-க்கும் link உள்ளது' : 'Guest list-ல் RM பெயர் இல்லை') + '</button>' + (noRm ? '<p class="pend">' + noRm + ' guests-க்கு RM பெயர் இல்லை</p>' : '') + '</div><div class="step"><h2>Print form QR link</h2><p class="mute">எல்லோருக்கும் ஒரே link. திறந்ததும் RD ID கேட்கும்.</p>' + one('Interested profiles', 'Form', S.form) + '</div><div class="step" style="margin-top:16px"><h2>இன்னும் Heads சேர்</h2><p class="mute">எத்தனை பேர் வேண்டுமானாலும் சேர்க்கலாம். ஒவ்வொருவருக்கும் தனி link வரும்.</p><label>பெயர்கள் <small>ஒரு வரிக்கு ஒரு பெயர்</small><textarea id="ln" rows="3"></textarea></label><label>யாருக்கு<select id="lr"><option value="Head">Head: admin report</option><option value="Gate">Gate team</option></select></label><button class="go" id="la">Link உருவாக்கு</button></div><p class="mute" style="margin-top:14px">ஒவ்வொரு guest-ன் தனி link: Guests பக்கத்தில் அவர் பெயரைத் தொடவும்.</p></div></div>';
  const up = async d => { const r = await call('linkSet', d); S.links = r.links; links(); toast('மாறிவிட்டது'); };
  $('rl').onclick = e => busy(e.target, () => up({ rms: 1 })); $('main').querySelectorAll('[data-c]').forEach(b => b.onclick = () => copy(b.dataset.c)); $('main').querySelectorAll('[data-o]').forEach(b => b.onclick = () => busy(b, () => up({ row: b.dataset.o, on: !!b.dataset.v })));
  $('main').querySelectorAll('[data-r]').forEach(b => b.onclick = () => { paint('wait', 'பெயர் மாற்று', '', '<input id="rn" maxlength="40" autocomplete="off" aria-label="பெயர்" style="color:var(--ink);max-width:380px"><button id="y">Save</button><button class="gh" id="cl">வேண்டாம்</button>'); $('rn').value = b.dataset.w; $('rn').focus(); $('cl').onclick = hide; $('y').onclick = () => { const v = $('rn').value.trim(); if (!v) return; hide(); busy(b, () => up({ row: b.dataset.r, name: v })); }; });
  $('main').querySelectorAll('[data-n]').forEach(b => b.onclick = () => sure('புதிய link கொடுக்கவா?', 'பழைய link உடனே நின்றுவிடும்', 'ஆம்', () => busy(b, () => up({ row: b.dataset.n, renew: 1 })))); $('la').onclick = e => busy(e.target, () => up({ add: $('ln').value, role: $('lr').value }));
}

/* ---------- WhatsApp settings + templates ---------- */
const EV = 'Royal Matchmaking - Elite Families Meet', TPL = {
  Invite: ['Invitation', 'Header: IMAGE. Category: Utility', 'Dear {{1}}, your entry for ' + EV + ' is confirmed.\n\nEntry Number: {{2}}\nDate: Sunday, 20 December 2026\nTime: 9:30 AM\nVenue: The Residency Towers, Ballroom 1, T.Nagar, Chennai\n\nPlease show the Entry Pass QR in the image above at the entrance.\n\nDuring the meeting, choose the profiles you like here: {{3}}\nThis link opens when the meeting starts.\n\nTeam Dream Alliance'],
  Welcome: ['Welcome', 'Header: none. Category: Utility', 'Dear {{1}}, welcome to ' + EV + '. Your entry is registered.\n\nEntry Number: {{2}}\n\nWhen you like a profile shown on the screen, open this link and select its number: {{3}}\nOur team will speak to you about it.\n\nTeam Dream Alliance'],
  Thanks: ['நன்றி + feedback', 'Header: none. Category: Utility', 'Dear {{1}}, thank you for attending ' + EV + ' today.\n\nPlease tell us how the meeting was and what we should improve: {{2}}\nIt takes one minute.\n\nYour Relationship Manager will contact you shortly.\n\nTeam Dream Alliance']
};
function set() {
  const v = (k, l, x) => '<label>' + l + '<input data-set="' + k + '" value="' + esc(S.set[k]) + '" autocomplete="off" ' + (x || '') + '></label>', sel = (k, l, o) => '<label>' + l + '<select data-set="' + k + '">' + o.map(x => '<option value="' + x[0] + '"' + (String(S.set[k]).toLowerCase() === x[0].toLowerCase() ? ' selected' : '') + '>' + x[1] + '</option>').join('') + '</select></label>';
  $('main').innerHTML = '<h1>WhatsApp settings</h1><div class="cols"><div class="step"><h2>AOC Portal API</h2>' + v('WhatsApp From Number', 'WhatsApp அனுப்பும் எண்', 'placeholder="+91"') + '<label>API key <small>' + (S.hasKey ? 'Save ஆகியுள்ளது. மாற்ற வேண்டும் என்றால் மட்டும் புதியதைப் போடவும்' : 'இன்னும் போடவில்லை') + '</small><input id="ak" type="password" autocomplete="off" placeholder="' + (S.hasKey ? '••••••••' : 'API key') + '"></label><button class="go" id="s1">Save</button></div><div class="step"><h2>Status தானாக வர: Webhook</h2><p>AOC Portal-ல் <b>WhatsApp → WA Utility → Webhook</b>-ல் இந்த URL-ஐப் போடவும். அதன் பிறகுதான் "சேர்ந்தது, படித்தது" எண்கள் வரும்.</p><p class="url">' + esc(S.hook || 'Web App URL முதலில் தேவை') + '</p><button id="hk">Webhook URL copy</button>' + sel('Link Needs Entry', 'Profiles யாருக்குத் தெரிய வேண்டும்?', [['Yes', 'உள்ளே entry ஆனவர்களுக்கு மட்டும்'], ['No', 'Link உள்ள எல்லோருக்கும்']]) + sel('Default Title', 'பெயருக்கு முன் மரியாதைச் சொல் <small>invitation, message, guest phone, gate-ல் மட்டும்</small>', TT.map(t => [t, t === 'None' ? 'வேண்டாம்' : t])) + sel('Short Links', 'Link நீளம்', [['No', 'முழு link'], ['Yes', 'சின்ன link (config.js save செய்த பிறகு)']]) + '<button id="s2">Save</button></div>' +
    Object.keys(TPL).map(k => '<div class="step"><h2>Template: ' + TPL[k][0] + '</h2><p class="mute">' + TPL[k][1] + '</p><div class="tpl">' + esc(TPL[k][2]) + '</div><button data-t="' + k + '">Template text copy</button>' + v(k + ' Template', 'AOC-ல் approve ஆன template பெயர்') + '<details><summary>Variables, header, button</summary>' + v(k + ' Variables', '{{1}} {{2}} {{3}} வரிசை <small>name, entry, id, link, feedback</small>') + sel(k + ' Header', 'Header', [['none', 'இல்லை'], ['image', 'Image (invitation)']]) + sel(k + ' Button', 'Link button', [['none', 'இல்லை'], ['suffix', 'URL button: கடைசிப் பகுதி மட்டும்'], ['full', 'URL button: முழு link']]) + '</details><button class="go" data-v="' + k + '">Save</button><div class="btns"><input id="tm-' + k + '" type="tel" placeholder="Test எண்" aria-label="Test எண்"><button data-e="' + k + '">Test அனுப்பு</button></div></div>').join('') + '</div>';
  const all = b => { const o = {}; b.closest('.step').querySelectorAll('[data-set]').forEach(i => { o[i.dataset.set] = i.value; }); return o; };
  $('s1').onclick = e => busy(e.target, async () => { await call('save', { set: all(e.target), apiKey: $('ak').value.trim() || undefined }); $('ak').value = ''; toast('Save ஆனது'); await load(); set(); }); $('s2').onclick = e => put(all(e.target)); $('hk').onclick = () => copy(S.hook);
  $('main').querySelectorAll('[data-t]').forEach(b => b.onclick = () => copy(TPL[b.dataset.t][2])); $('main').querySelectorAll('[data-v]').forEach(b => b.onclick = () => put(all(b)));
  $('main').querySelectorAll('[data-e]').forEach(b => b.onclick = () => busy(b, async () => { await call('test', { kind: b.dataset.e.toLowerCase(), mobile: $('tm-' + b.dataset.e).value }, 60000); toast('AOC ஏற்றுக்கொண்டது. Phone-ல் பார்க்கவும்.'); }));
}

/* ---------- gate: ID list ---------- */
function ids() {
  if (!$('iq')) {
    $('main').innerHTML = '<div><h1>பெயர் / ID மூலம் entry</h1><p class="mute">Entry pass இல்லை என்றாலும் பரவாயில்லை. பெயர் அல்லது ID தேடி "வந்தார்" தொடவும்</p></div><label>பெயர், ID, RM அல்லது mobile கடைசி 4 எண்<input id="iq" type="search" autocomplete="off" style="font-size:22px"></label><div id="il"></div>';
    $('iq').oninput = list; $('il').onclick = e => { const b = e.target.closest('[data-k]'); if (b) look({ no: b.dataset.k }); };
  }
  list();
  function list() { const q = $('iq').value.trim().toLowerCase().replace(/\s/g, ''), L = S.g.filter(g => g.state !== 'cancelled' && (!q || [g.no, g.elite, g.name, g.cand, g.last4, g.rm].join('|').toLowerCase().replace(/\s/g, '').includes(q))).sort((a, b) => !!a.in - !!b.in || a.no.localeCompare(b.no, 'en', { numeric: true })); $('il').innerHTML = L.map(g => '<div class="pf"><div><span class="id">' + esc(id(g)) + '</span><b>' + esc(g.name) + '</b><span class="mute">' + esc([g.cand !== g.name && g.cand, g.elite, '••' + g.last4, g.rm && 'RM ' + g.rm, g.paid ? '' : 'Fee not paid'].filter(Boolean).join(' · ')) + '</span></div>' + (g.in ? '<button data-k="' + esc(g.no) + '" class="did">✓ ' + g.in + ' பேர்<br>' + time(g.at) + '</button>' : '<button class="gold" data-k="' + esc(g.no) + '">வந்தார்</button>') + '</div>').join('') || '<p class="load mute">இந்த ID இல்லை. On-spot-ல் register செய்யலாம்.</p>'; }
}

/* ---------- gate: on-spot registration, nothing compulsory ---------- */
function spot() {
  if ($('sf')) return; const f = (i, l, x) => '<label>' + l + '<input id="' + i + '" autocomplete="off" ' + (x || '') + '></label>', seg = (i, t, o) => '<fieldset><legend>' + t + '</legend><div class="seg" id="' + i + '">' + o.map(x => '<button type="button" data-v="' + x[0] + '" aria-pressed="' + !!x[2] + '">' + x[1] + '</button>').join('') + '</div></fieldset>';
  $('main').innerHTML = '<div><h1>On-spot registration</h1><p class="mute">தெரிந்ததை மட்டும் நிரப்பினால் போதும். எதுவும் கட்டாயம் இல்லை.</p></div><form id="sf">' + f('s-mobile', 'WhatsApp எண் <small>இருந்தால் message, profiles link போகும்</small>', 'type="tel" inputmode="tel" maxlength="16"') + '<div class="two" style="grid-template-columns:2fr 3fr"><label>மரியாதைச் சொல்<select id="s-title">' + topt('') + '</select></label>' + f('s-name', 'Guest பெயர்', 'maxlength="60"') + '</div>' + seg('s-paid', 'Registration fee ₹10,000', [['Yes', 'Paid'], ['No', 'Not paid']]) + seg('s-side', 'யாருக்கு வரன் தேடுகிறார்கள்?', [['Groom', 'மணமகன் / Groom'], ['Bride', 'மணமகள் / Bride']]) +
    f('s-cand', 'மணமகன் / மணமகள் பெயர்', 'maxlength="60"') + '<div class="two">' + f('s-age', 'வயது', 'type="number" min="18" max="80" inputmode="numeric"') + f('s-city', 'ஊர்', 'maxlength="60"') + '</div><div class="two">' + f('s-edu', 'படிப்பு', 'maxlength="60"') + f('s-job', 'வேலை / தொழில்', 'maxlength="60"') + '</div>' + f('s-comm', 'Community', 'maxlength="60"') + '<label>RM<select id="s-rm"><option value=""></option>' + S.rms.map(r => '<option>' + esc(r) + '</option>').join('') + '</select></label><label>எத்தனை members வந்திருக்கிறார்கள்?<select id="s-n">' + Array.from({ length: 20 }, (_, i) => '<option>' + (i + 1) + '</option>').join('') + '</select></label>' + seg('s-show', 'Profile-ஐ மற்ற families-க்குக் காட்டலாமா? (கேட்டு போடவும்)', [['Yes', 'காட்டலாம்', 1], ['No', 'வேண்டாம்']]) + '<button class="go" id="s-go">உள்ளே அனுமதி</button><p id="s-msg" class="pend" role="alert"></p></form>';
  const V = { paid: '', side: '', show: 'Yes' }, rid = uid(); Object.keys(V).forEach(k => { $('s-' + k).onclick = e => { const v = e.target.dataset.v; if (!v) return; V[k] = V[k] === v && k !== 'show' ? '' : v; $('s-' + k).querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === V[k])); }; });
  const go = async any => {
    const v = k => $('s-' + k).value.trim(); $('s-go').disabled = true; $('s-msg').textContent = 'பதிவாகிறது…';
    try {
      const r = await call('walkin', { id: rid, f: Object.assign({ title: v('title'), name: v('name'), mobile: v('mobile'), cand: v('cand'), age: v('age'), city: v('city'), edu: v('edu'), job: v('job'), comm: v('comm'), rm: v('rm'), persons: v('n'), anyway: any }, V) }, 25000);
      if (r.exists) { $('s-go').disabled = false; $('s-msg').textContent = ''; paint('wait', 'இந்த எண் ஏற்கெனவே உள்ளது', '', who(r.guest) + '<button id="y">இவர்தான், entry போடு</button><button class="gh" id="n">வேறு நபர், புதிதாகச் சேர்</button>'); $('y').onclick = () => { hide(); $('sf').remove(); spot(); result(r.guest.state, r.guest); }; $('n').onclick = () => { hide(); go(true); }; return; }
      $('sf').remove(); if (!S.g.some(g => g.no === r.guest.no)) S.g.push(r.guest); beep(true); paint('done', 'Welcome!', 'Register ஆகிவிட்டது', who(r.guest) + '<p class="sub">' + r.guest.in + ' members · Fee ' + (r.guest.paid ? 'paid' : 'not paid') + '</p><p class="sub" id="wl"></p><button id="cl">அடுத்த guest</button>'); $('cl').onclick = () => { hide(); spot(); }; welcome(r.guest);
    } catch (er) { if ($('s-go')) { $('s-go').disabled = false; $('s-msg').textContent = er.message; } else toast(er.message); }
  };
  $('sf').onsubmit = e => { e.preventDefault(); const m = $('s-mobile').value.replace(/\D/g, ''); if (m.length >= 10 && m.length <= 15) return go(); sure(m ? 'WhatsApp எண் சரியாக இல்லை' : 'WhatsApp எண் இல்லை', 'Message-ம் profiles link-ம் போகாது. இப்படியே தொடரவா?', 'ஆம், தொடரவும்', () => go()); };
}
/* message after entry: the gate does not wait for it, and the Sheet's timer sends any that fail here */
function welcome(g) {
  const el = $('wl'), say = t => { if (el) el.textContent = t; }; if (!g.tel) return say('WhatsApp எண் இல்லை, message போகாது'); say('Welcome message அனுப்புகிறது…');
  call('welcome', { no: g.no }, 45000).then(() => say('WhatsApp-ல் welcome message போனது'), e => say(e.off ? 'Welcome message குறித்த நேரத்தில் போகும்' : 'Welcome message பிறகு போகும்'));
}

/* ---------- gate: scan ---------- */
function scan() {
  if ($('cam')) return lastLine();
  $('main').innerHTML = '<div id="cam"><video id="vid" playsinline muted hidden></video><div class="f" id="fr" hidden></div><div class="m" id="cm"><p>Guest-ன் QR-ஐ scan செய்ய camera-வைத் திறக்கவும்</p><button class="gold" id="on">Camera திற</button></div></div><div id="demoScan"></div><div class="btns"><label class="file">Photo எடுத்து scan<input id="shot" type="file" accept="image/*" capture="environment" aria-label="Scan from a photo"></label><button id="toId">பெயர் / ID தேடு</button><button id="toSpot">On-spot entry</button></div><div class="lastl" id="ll" hidden><span id="lt"></span><button id="un">Undo</button></div><p class="off" id="of" hidden></p>';
  $('on').onclick = startCam; $('shot').onchange = photo; $('toId').onclick = () => tab('ids'); $('toSpot').onclick = () => tab('spot'); lastLine(); if (demo) demo.scan(onCode);
  $('un').onclick = async () => {
    const L = S.last; if (!L) return; $('un').disabled = true; const i = queue.findIndex(x => x.id === L.id);
    try { await call('undo', { id: L.id }).catch(e => { if (i < 0) throw e; }); if (i >= 0) queue.splice(i, 1); S.last = null; toast('Entry நீக்கப்பட்டது'); await load(); } catch (e) { toast(e.message); } $('un').disabled = false; lastLine();
  };
}
function lastLine() { if (!$('ll')) return; $('ll').hidden = !S.last; if (S.last) $('lt').textContent = 'கடைசி entry: ' + S.last.name + ' (' + S.last.n + ')'; saveQ(); }

/* entries made without network */
let queue = [], flushing = false; const clash = []; try { queue = JSON.parse(mem.get('q') || '[]'); } catch (e) {}
function saveQ() { if (!demo) mem.set('q', JSON.stringify(queue)); if (!$('of')) return; $('of').hidden = !queue.length && !clash.length; $('of').textContent = (queue.length ? 'Network இல்லை: ' + queue.length + ' entry இந்த phone-ல் உள்ளது. Network வந்ததும் தானாகப் பதிவாகும். ' : '') + (clash.length ? 'இரண்டு முறை வந்த pass: ' + clash.join(', ') : ''); }
async function flush() {
  if (flushing || !queue.length || !S.role) return; flushing = true;
  while (queue.length) { const q = queue[0]; try { const r = await call('admit', q, 15000); if (!r.done) clash.push(q.no); queue.shift(); } catch (e) { if (e.net || e.busy) break; clash.push(q.no); queue.shift(); } saveQ(); }
  flushing = false;
}
setInterval(flush, 8000); addEventListener('online', flush);
function bump(n, c) { const g = S.g.find(x => x.no === n); if (!g) return null; if (!g.in) { g.at = Date.now(); g.gate = S.name; } g.in += c; g.state = 'in'; return g; }
async function hash(s) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)); return [...new Uint8Array(b)].slice(0, 12).map(x => x.toString(16).padStart(2, '0')).join(''); }

/* reader: the phone's own QR reader if Chrome has it, otherwise jsQR, with a second pass for glare */
let stream = null, seen = { code: '', at: 0 }, turn = 0, native = null; const cv = document.createElement('canvas'), cx = cv.getContext('2d', { willReadFrequently: true });
(async () => { try { if ((await BarcodeDetector.getSupportedFormats()).includes('qr_code')) native = new BarcodeDetector({ formats: ['qr_code'] }); } catch (e) {} })();
function stretch(d, w, h) {
  const H = new Uint32Array(256); let n = 0, lo = 0, hi = 255, a = 0;
  for (let y = h >> 2; y < h - (h >> 2); y += 2) for (let x = w >> 2; x < w - (w >> 2); x += 2) { H[d[(y * w + x) * 4 + 1]]++; n++; }
  for (a = 0; lo < 255 && (a += H[lo]) < n * .03;) lo++; for (a = 0; hi > 0 && (a += H[hi]) < n * .03;) hi--; if (hi - lo < 12) return;
  for (let i = 0; i < d.length; i += 4) d[i] = d[i + 1] = d[i + 2] = Math.max(0, Math.min(255, (d[i + 1] - lo) * 255 / (hi - lo)));
}
function read(d, w, h, both) { const o = { inversionAttempts: both ? 'attemptBoth' : 'dontInvert' }; let r = jsQR(d, w, h, o); if (!r || !r.data) { stretch(d, w, h); r = jsQR(d, w, h, o); } return r && r.data ? r.data : ''; }
function decode(s, w, h, max, both, y0) { const k = Math.min(1, max / Math.max(w, h)); cv.width = Math.round(w * k); cv.height = Math.round(h * k); cx.drawImage(s, 0, y0 || 0, w, h, 0, 0, cv.width, cv.height); return read(cx.getImageData(0, 0, cv.width, cv.height).data, cv.width, cv.height, both); }
const isMap = c => /google\.[a-z.]+\/maps|maps\.app|goo\.gl\/maps/.test(c);
/* The card also carries the venue's map QR. If both are in view, the entry pass wins. */
async function nat(s) { if (!native) return ''; try { const r = (await native.detect(s)).map(x => x.rawValue); return r.find(x => !isMap(x)) || r[0] || ''; } catch (e) { return ''; } }
async function startCam() {
  try { if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw 0; stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1280 } }, audio: false }); $('vid').srcObject = stream; await $('vid').play(); $('vid').hidden = $('fr').hidden = false; $('cm').hidden = true; tick(); }
  catch (e) { stopCam(); if ($('cm')) $('cm').firstElementChild.textContent = e && e.name === 'NotAllowedError' ? 'Camera அனுமதி இல்லை. Browser settings-ல் camera-வை Allow செய்யவும். அல்லது கீழே photo எடுத்து scan செய்யவும்.' : 'Camera திறக்கவில்லை. Link-ஐ Chrome அல்லது Safari-ல் திறக்கவும். அல்லது கீழே photo எடுத்து scan செய்யவும்.'; }
}
function stopCam() { if (stream) stream.getTracks().forEach(t => t.stop()); stream = null; if ($('vid')) { $('vid').hidden = $('fr').hidden = true; $('cm').hidden = false; } }
async function tick() {
  const v = $('vid'); if (!stream || !v) return;
  if (!S.busy && v.videoWidth) {
    let c = await nat(v) || (stream ? decode(v, v.videoWidth, v.videoHeight, turn++ % 3 ? 640 : 960) : ''), now = Date.now();
    // The venue's map QR is on the same picture: look above it before saying so.
    if (c && isMap(c) && stream) for (const p of [.72, .55]) if (isMap(c)) c = decode(v, v.videoWidth, v.videoHeight * p, 960) || c;
    // The QR just handled may still be in front of the camera: wait until it has been away for 2 seconds.
    if (S.busy || !stream) { /* already handling one */ } else if (c && c === seen.code && now - seen.at < 2000) seen.at = now; else if (c) { seen = { code: c, at: now }; onCode(c); }
  }
  setTimeout(tick, 120);
}
async function photo(e) {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return; const im = new Image(), u = URL.createObjectURL(f);
  im.onload = async () => { const w = im.naturalWidth, h = im.naturalHeight; let c = await nat(im); for (const m of [900, 1600, 500]) if (!c || isMap(c)) c = decode(im, w, h, m, true) || c; for (const [y, p] of [[0, .72], [.3, .45], [.5, .5]]) if (!c || isMap(c)) c = decode(im, w, h * p, 1100, true, h * y) || c; URL.revokeObjectURL(u); c ? onCode(c) : toast('Photo-வில் QR தெரியவில்லை. அருகில் வைத்து மீண்டும் எடுக்கவும்.'); };
  im.onerror = () => toast('இந்த photo-வைத் திறக்க முடியவில்லை'); im.src = u;
}
function onCode(c) { if (S.busy) return; if (isMap(c)) { beep(false); paint('map', 'Location QR', 'இது hotel-க்கு வழி காட்டும் QR. கீழே Entry Pass-ல் உள்ள பெரிய QR-ஐ scan செய்யவும்.', '<button id="cl">அடுத்த scan</button>'); $('cl').onclick = hide; return; } look({ code: c }); }

/* ---------- result ---------- */
let timer, au;
function beep(ok) { try { au = au || new (window.AudioContext || window.webkitAudioContext)(); const o = au.createOscillator(), g = au.createGain(); o.frequency.value = ok ? 1100 : 260; g.gain.value = .2; o.connect(g).connect(au.destination); o.start(); o.stop(au.currentTime + (ok ? .13 : .45)); } catch (e) {} try { navigator.vibrate && navigator.vibrate(ok ? 90 : [180, 80, 180]); } catch (e) {} }
function hide() { clearTimeout(timer); seen.at = Date.now(); $('res').hidden = true; S.busy = false; }
function paint(c, t, s, b) { S.busy = true; clearTimeout(timer); const r = $('res'); r.className = c; r.hidden = false; r.innerHTML = '<h2>' + esc(t) + '</h2><p class="sub">' + esc(s) + '</p>' + (b || ''); }
const who = g => '<p class="nm">' + esc(polite(g)) + '</p><p class="sub">' + esc([no(g.no), g.elite].filter(Boolean).join(' · ')) + (g.rm ? '<br>RM ' + esc(g.rm) : '') + '</p>';
/* The list is already on the phone, so a good pass is recognised at once. The Sheet still has the last word. */
async function look(q) {
  S.busy = true; let g = null; if (S.fresh) { const h = q.code ? await hash(q.code) : ''; g = S.g.find(x => q.code ? x.h === h : x.no === q.no) || null; }
  if (g && g.state === 'valid') return result('valid', g); paint('wait', 'சரிபார்க்கிறது…', '', g ? who(g) : '');
  try { const r = await call('check', q, S.fresh ? 6000 : 25000); result(r.state, r.guest); } catch (e) { if (e.net && S.fresh) return result(g ? g.state : 'invalid', g); hide(); toast(e.message); }
}
function result(st, g, late, pay) {
  if (st === 'unpaid' && !pay) {
    beep(false); paint('unpaid', 'Fee not paid', 'பணம் இன்னும் பதிவாகவில்லை', who(g) + '<button id="p1">₹10,000 வாங்கியாச்சு (Paid)</button><button id="p2">பிறகு வாங்கலாம், உள்ளே விடு</button><button class="gh" id="cl">Cancel</button>'); $('p1').onclick = () => result('unpaid', g, false, 'Yes'); $('p2').onclick = () => result('unpaid', g, false, 'Later'); $('cl').onclick = hide; return;
  }
  if (st === 'valid' || late || pay) {
    const i = uid(), pick = n => '<button data-n="' + n + '">' + n + '</button>'; beep(true);
    paint('valid', late ? 'கூடுதல் family' : '✓ Valid', late ? 'இன்னும் எத்தனை பேர் வந்தார்கள்?' : 'Welcome to Elite Families Meet', who(g) + (late ? '' : '<p class="sub">எத்தனை members வந்திருக்கிறார்கள்?' + (g.booked ? ' (booking ' + g.booked + ')' : '') + '</p>') + '<div class="nums">' + [1, 2, 3, 4, 5, 6, 7, 8].map(pick).join('') + '</div><button class="gh" id="cl">Cancel</button><p id="er" role="alert"></p>');
    $('cl').onclick = hide; $('res').querySelector('.nums').onclick = async e => { const n = +e.target.dataset.n; if (!n) return; $('res').querySelectorAll('button').forEach(b => b.disabled = true); $('er').textContent = 'பதிவாகிறது…'; try { await admit(g, n, i, late, pay); } catch (x) { $('res').querySelectorAll('button').forEach(b => b.disabled = false); $('er').textContent = x.message; } };
    return;
  }
  beep(false); const T = { in: ['Already entered', 'இந்த guest ஏற்கெனவே உள்ளே வந்துவிட்டார்'], invalid: ['Not valid', 'இது செல்லாத QR'], cancelled: ['Cancelled', 'இந்த pass ரத்து செய்யப்பட்டது'] }[st];
  paint(st, T[0], T[1], (g ? who(g) : '') + (st === 'in' ? '<p class="sub">' + g.in + ' பேர் · ' + time(g.at) + '</p>' : '') + '<button id="cl">அடுத்த guest</button>' + (st === 'in' ? '<button class="gh" id="lt2">அதே family-ல் இன்னும் சிலர் வந்தார்கள்</button>' : ''));
  $('cl').onclick = hide; if ($('lt2')) $('lt2').onclick = () => result('valid', g, true);
}
async function admit(g, n, i, late, pay) {
  const q = { no: g.no, n, id: i, late: !!late, pay: pay || '', at: Date.now() }; let x = g, off = false;
  try { const r = await call('admit', q, 8000); if (!r.done) return result(r.state, r.guest); x = r.guest; const j = S.g.findIndex(y => y.no === g.no); if (j >= 0) S.g[j] = x; }
  // No network: accept from the list on this phone and record it later. The same ID is never counted twice.
  catch (e) { if (!e.net || !S.fresh) throw e; queue.push(q); x = bump(g.no, n) || g; off = true; }
  S.last = { id: i, name: g.name, n }; lastLine(); if (S.tab === 'ids') { $('iq').value = ''; ids(); } beep(true);
  paint('done', 'Welcome!', n + ' பேர் உள்ளே', who(x) + (off ? '<p>Network இல்லை. Phone-ல் சேமிக்கப்பட்டது.</p>' : '<p class="sub" id="wl"></p>') + '<button id="cl">அடுத்த guest</button>'); $('cl').onclick = hide; timer = setTimeout(hide, 2600); if (!off && !late) welcome(x);
}

window.APP = { S, load, stopCam, tab, frame, liked, stats, go(k) { key = k; S.tab = ''; S.open = null; stopCam(); $('toast').hidden = true; $('res').hidden = true; S.busy = false; scrollTo(0, 0); return load(true); } };
if (demo) demo.bar();
load(true).then(flush);
}
