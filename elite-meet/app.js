{
const $ = id => document.getElementById(id), P = new URLSearchParams(location.search);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const mem = { get(k) { try { return localStorage.getItem('em-' + k) || ''; } catch (e) { return ''; } }, set(k, v) { try { localStorage.setItem('em-' + k, v); } catch (e) {} } };
const demo = window.DEMO || null, sid = P.get('s') || ''; let key = location.hash.slice(1);
const S = { role: '', name: '', g: [], rms: [], due: {}, tab: '', filter: 'in', busy: false, fresh: false, last: null, pin: mem.get('pin'), open: null };
const time = ms => ms ? new Date(ms).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'Asia/Kolkata' }).toUpperCase() : '';
const no = s => s.replace(/^([A-Z]+)(\d)/, '$1 $2');
const uid = () => 'E' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const net = m => Object.assign(new Error(m), { net: true });
async function call(action, d, ms) {
  const q = Object.assign({ action, key, pin: S.pin }, d); let r;
  if (demo) r = await demo.api(q);
  else {
    if (!/^[\w-]{20,}$/.test(sid) || key.length < 30) throw Object.assign(new Error('உங்களுக்கு வந்த link-ஐ முழுமையாகத் திறக்கவும்.'), { gone: true });
    const ac = new AbortController(), t = setTimeout(() => ac.abort(), ms || 30000);
    try { r = await (await fetch('https://script.google.com/macros/s/' + sid + '/exec', { method: 'POST', body: JSON.stringify(q), signal: ac.signal })).json(); }
    catch (e) { throw net('Network பிரச்சனை. மீண்டும் முயற்சிக்கவும்.'); } finally { clearTimeout(t); }
  }
  if (!r.ok) throw Object.assign(new Error(r.error || 'Error'), { gone: r.gone, pin: r.pin, busy: r.busy });
  return r;
}
let tt; function toast(m) { $('toast').textContent = m; $('toast').hidden = false; clearTimeout(tt); tt = setTimeout(() => $('toast').hidden = true, 3500); }

/* ---------- start ---------- */
const TABS = { super: [['console', 'Console'], ['dash', 'Report'], ['scan', 'Scan'], ['spot', 'On-spot']], head: [['dash', 'Report']], gate: [['scan', 'Scan'], ['spot', 'On-spot'], ['dash', 'வந்தவர்கள்']], rm: [['mine', 'Customers']] };
async function load(first) {
  try {
    const r = await call('data'); S.role = r.role; S.name = r.name; S.g = r.guests; S.rms = r.rms || []; S.due = r.due || {}; S.fresh = true; queue.forEach(q => bump(q.no, q.n));
    if (first || !S.tab) { S.tab = TABS[S.role][0][0]; frame(); } else if (['dash', 'mine', 'console'].includes(S.tab) && !S.open && !S.sending) draw();
  } catch (e) {
    if (e.pin) return askPin(e.message);
    if (first || e.gone) { $('nav').hidden = true; $('main').innerHTML = '<div class="load"><h2>' + esc(e.message) + '</h2><br><button class="go" id="re">மீண்டும் முயற்சி</button></div>'; $('re').onclick = () => load(true); }
  }
}
function askPin(m) {
  $('main').innerHTML = '<div class="step"><h1>Super Admin Console</h1><p>Sharif · Chennai MIS Team</p><label>Console PIN<input id="pin" type="password" inputmode="numeric" maxlength="6" autocomplete="off"></label><button class="go" id="ok">திற / Open</button><p class="pend" role="alert">' + esc(m) + '</p></div>';
  $('ok').onclick = () => { S.pin = $('pin').value; mem.set('pin', S.pin); load(true); }; $('pin').onkeydown = e => { if (e.key === 'Enter') $('ok').click(); };
}
const WHO = { super: 'Super Admin · Chennai MIS Team', head: 'Admin', gate: 'Entry team', rm: 'Relationship Manager' };
function frame() {
  $('me').innerHTML = '<b>' + esc(S.name) + '</b>' + WHO[S.role]; const T = TABS[S.role]; $('nav').hidden = T.length < 2;
  $('nav').innerHTML = T.map(t => '<button role="tab" id="t-' + t[0] + '" data-t="' + t[0] + '" aria-selected="' + (S.tab === t[0]) + '">' + t[1] + '</button>').join(''); draw();
}
$('nav').onclick = e => { const t = e.target.dataset.t; if (!t) return; stopCam(); S.tab = t; S.open = null; frame(); scrollTo(0, 0); load(); };
function draw() { ({ dash, scan, spot, mine, console: cons })[S.tab](); }
setInterval(() => { if (S.role && !S.busy && !demo && document.visibilityState === 'visible') load(); }, 20000);

/* ---------- report ---------- */
function stats(G) {
  const a = G.filter(g => g.state !== 'cancelled'), c = a.filter(g => g.in > 0), sum = L => L.reduce((x, g) => x + g.in, 0), rm = {};
  a.forEach(g => { const k = g.rm || 'RM இல்லை'; rm[k] = rm[k] || { all: 0, in: 0, p: 0 }; rm[k].all++; if (g.in) { rm[k].in++; rm[k].p += g.in; } });
  return { all: a, came: c.sort((x, y) => y.at - x.at), pend: a.filter(g => !g.in), persons: sum(c), elite: c.filter(g => !g.spot), eliteAll: a.filter(g => !g.spot), spot: c.filter(g => g.spot), rm: Object.entries(rm).sort((x, y) => y[1].in / y[1].all - x[1].in / x[1].all || y[1].all - x[1].all), groom: c.filter(g => g.side === 'Groom').length, bride: c.filter(g => g.side === 'Bride').length };
}
const row = (g, tag, x) => '<' + (tag || 'div') + ' class="g"' + (x || '') + '><b>' + esc(g.name) + '</b><span class="r ' + (g.in ? 'in' : 'pend') + '">' + (g.in ? g.in + ' பேர் வந்தார்கள்' : g.state === 'unpaid' ? 'Payment இல்லை' : 'Pending') + '</span><span class="mute">' + esc([no(g.no), g.elite, g.spot ? 'On-spot' : '', g.rm && 'RM ' + g.rm].filter(Boolean).join(' · ')) + '</span><span class="mute r">' + time(g.at) + '</span></' + (tag || 'div') + '>';
function dash() {
  const s = stats(S.g), pc = s.eliteAll.length ? Math.round(100 * s.elite.length / s.eliteAll.length) : 0, slot = {};
  s.came.forEach(g => { const d = new Date(g.at + 19800000), k = d.getUTCHours() * 2 + (d.getUTCMinutes() >= 30 ? 1 : 0); slot[k] = (slot[k] || 0) + g.in; });
  const ks = Object.keys(slot).map(Number), hrs = []; if (ks.length) for (let k = Math.max(Math.min(...ks), Math.max(...ks) - 7); k <= Math.max(...ks); k++) hrs.push([k, slot[k] || 0]); const mx = Math.max(1, ...hrs.map(h => h[1]));
  const L = S.filter === 'in' ? s.came : s.pend, hm = k => ((k >> 1) % 12 || 12) + (k & 1 ? ':30' : ':00');
  $('main').innerHTML = '<div class="hero"><h1>Royal Matchmaking</h1><p>Elite Families Meet · 20 Dec 2026</p><div class="n"><b id="inN">' + s.persons + '</b><span>பேர் உள்ளே<br>' + s.came.length + ' families</span></div><div class="bar"><i style="width:' + pc + '%"></i></div><p style="margin-top:8px">அழைத்த ' + s.eliteAll.length + ' Elite families-ல் ' + s.elite.length + ' வந்தார்கள் (' + pc + '%)</p></div>' +
    '<div class="three"><p><b>' + s.elite.length + '</b>Elite families</p><p><b>' + s.spot.length + '</b>On-spot families</p><p><b>' + s.pend.length + '</b>இன்னும் வரவில்லை</p></div>' +
    (s.groom + s.bride ? '<p>வந்த profiles: மணமகன் (Groom) <b>' + s.groom + '</b> · மணமகள் (Bride) <b>' + s.bride + '</b></p>' : '') +
    (hrs.length ? '<section><h2>எப்போது வந்தார்கள்</h2><div class="hrs">' + hrs.map(h => '<div><b>' + (h[1] || '') + '</b><i style="height:' + 72 * h[1] / mx + '%"></i>' + hm(h[0]) + '</div>').join('') + '</div></section>' : '') +
    (S.role !== 'gate' ? '<section id="rmw"><h2>RM வாரியாக</h2>' + s.rm.map(([k, v]) => '<div class="rm"><b>' + esc(k) + '</b><span>' + v.in + '/' + v.all + ' families · ' + v.p + ' பேர்</span><div class="t"><i style="width:' + 100 * v.in / v.all + '%"></i></div></div>').join('') + '</section>' : '') +
    '<section id="lst"><div class="seg"><button data-f="in" aria-pressed="' + (S.filter === 'in') + '">வந்தவர்கள் (' + s.came.length + ')</button><button data-f="out" aria-pressed="' + (S.filter !== 'in') + '">Pending (' + s.pend.length + ')</button></div>' + (L.map(g => row(g)).join('') || '<p class="load mute">யாரும் இல்லை</p>') + '</section>' +
    (S.role !== 'gate' ? '<button id="copy">Report-ஐ copy செய் (WhatsApp)</button>' : '');
  document.querySelector('#lst .seg').onclick = e => { if (e.target.dataset.f) { S.filter = e.target.dataset.f; dash(); } };
  if ($('copy')) $('copy').onclick = async () => {
    const t = '*Royal Matchmaking - Elite Families Meet*\nReport: ' + time(Date.now()) + '\n\nPersons inside: ' + s.persons + '\nElite families: ' + s.elite.length + ' of ' + s.eliteAll.length + '\nOn-spot families: ' + s.spot.length + '\nPending: ' + s.pend.length + '\n\n*RM wise*\n' + s.rm.map(([k, v]) => k + ': ' + v.in + '/' + v.all).join('\n');
    try { await navigator.clipboard.writeText(t); toast('Copy ஆனது. WhatsApp-ல் paste செய்யவும்.'); } catch (e) { toast('Copy ஆகவில்லை'); }
  };
}

/* ---------- RM ---------- */
function mine() {
  if (S.open) return card(S.open);
  const c = S.g.filter(g => g.in).length;
  $('main').innerHTML = '<div class="hero"><h1>உங்கள் customers</h1><div class="n"><b>' + c + '</b><span>/ ' + S.g.length + ' families<br>வந்துவிட்டார்கள்</span></div></div><label>Customer பெயர் அல்லது mobile எண்<input id="q" type="search" autocomplete="off" placeholder="98xxxxxxxx"></label><div id="l"></div>';
  const go = () => { const q = $('q').value.trim().toLowerCase(), d = q.replace(/\D/g, '').slice(-10); $('l').innerHTML = S.g.filter(g => !q || (g.name + ' ' + g.no + ' ' + g.elite).toLowerCase().includes(q) || (d.length > 2 && g.mobile.replace(/\D/g, '').includes(d))).map(g => '<button class="g" data-k="' + esc(g.no) + '"><b>' + esc(g.name) + '</b><span class="r ' + (g.in ? 'in' : 'mute') + '">' + (g.in ? g.in + ' பேர் வந்தார்கள்' : g.state === 'unpaid' ? 'Payment இல்லை' : g.inv === 'Sent' ? 'Invite அனுப்பியது' : 'Invite அனுப்பவில்லை') + '</span><span class="mute">' + esc([no(g.no), g.elite, g.mobile].filter(Boolean).join(' · ')) + '</span><span class="mute r">' + time(g.at) + '</span></button>').join('') || '<p class="load">உங்கள் list-ல் இல்லை</p>'; };
  $('q').oninput = go; go(); $('l').onclick = e => { const b = e.target.closest('button'); if (!b) return; const g = S.g.find(x => x.no === b.dataset.k); if (!g.code) return toast('Payment பதிவான பிறகு invite அனுப்பலாம்.'); S.open = g; card(g); scrollTo(0, 0); };
}
async function card(g) {
  $('main').innerHTML = '<button id="bk">← திரும்பு</button><canvas id="pass"></canvas><button class="go" id="sh">என் WhatsApp-ல் share செய்</button><button class="gold" id="sd">Customer-க்கு நேராக அனுப்பு</button><p class="mute" style="text-align:center">' + esc(g.name + ' · ' + g.mobile) + '</p>';
  $('bk').onclick = () => { S.open = null; draw(); };
  try { await INVITE.draw($('pass'), g); } catch (e) { return toast('Invitation படம் திறக்கவில்லை'); }
  $('sh').onclick = () => $('pass').toBlob(async b => {
    const f = new File([b], g.no + ' Elite Meet invitation.jpg', { type: 'image/jpeg' });
    try { if (navigator.canShare && navigator.canShare({ files: [f] })) return await navigator.share({ files: [f], text: 'Dear ' + g.name + ', your invitation and entry QR for Royal Matchmaking - Elite Families Meet.' }); } catch (e) { if (e.name === 'AbortError') return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = f.name; a.click(); toast('படம் download ஆனது. WhatsApp-ல் இணைத்து அனுப்பவும்.');
  }, 'image/jpeg', .92);
  $('sd').onclick = async () => { $('sd').disabled = true; try { await call('rmSend', { no: g.no }); g.inv = 'Sent'; toast(g.name + '-க்கு invitation அனுப்பப்பட்டது.'); } catch (e) { toast(e.message); $('sd').disabled = false; } };
}

/* ---------- console ---------- */
function cons() {
  const s = stats(S.g), d = S.due, noCard = S.g.filter(g => g.code && !g.spot && !g.card && g.inv !== 'Sent').length;
  $('main').innerHTML = '<div class="hero"><h1>Elite Meet Console</h1><p>Sharif · Chennai MIS Team</p><div class="n"><b>' + s.persons + '</b><span>பேர் உள்ளே<br>' + s.pend.length + ' families pending</span></div></div>' +
    '<div class="step"><h2>Event-க்கு முன்: Invitation</h2><p>' + s.eliteAll.length + ' guests · ' + s.eliteAll.filter(g => g.inv === 'Sent').length + ' அனுப்பியது · ' + (d.invite || 0) + ' அனுப்ப வேண்டும்</p><button id="mk"' + (noCard ? '' : ' disabled') + '>1. பெயருடன் invitation தயார் செய் (' + noCard + ')</button><button class="go" id="iv"' + (d.invite ? '' : ' disabled') + '>2. எல்லோருக்கும் WhatsApp அனுப்பு (' + (d.invite || 0) + ')</button><p id="prog" role="status"></p></div>' +
    '<div class="step"><h2>Event முடிந்ததும்: நன்றி</h2><p>வந்தவர்களுக்கு மட்டும் போகும்: ' + (d.thanks || 0) + ' families</p><button class="gold" id="th"' + (d.thanks ? '' : ' disabled') + '>Thank-you message அனுப்பு</button></div>' +
    '<div class="step"><h2>Payment இல்லாதவர்கள்</h2>' + (S.g.filter(g => g.state === 'unpaid').map(g => '<div class="g"><b>' + esc(g.name) + '</b><button data-p="' + esc(g.no) + '" style="width:auto">Paid</button><span class="mute">' + esc(no(g.no)) + '</span></div>').join('') || '<p class="mute">யாரும் இல்லை</p>') + '</div>';
  $('mk').onclick = async () => {
    S.sending = true; $('mk').disabled = true; const L = S.g.filter(g => g.code && !g.spot && !g.card && g.inv !== 'Sent'), cv = document.createElement('canvas'); let i = 0;
    try { for (const g of L) { await INVITE.draw(cv, g); await call('card', { no: g.no, jpg: cv.toDataURL('image/jpeg', .85).split(',')[1] }, 60000); g.card = true; $('prog').textContent = ++i + ' / ' + L.length + ' invitation தயார்'; } } catch (e) { toast(e.message); }
    S.sending = false; load();
  };
  const send = (kind, word, n) => sure(n + ' families-க்கு ' + word + ' அனுப்பவா?', async () => {
    S.sending = true; let sent = 0, bad = 0; $('iv').disabled = $('th').disabled = true;
    try { for (;;) { const r = await call('batch', { kind }, 90000); sent += r.sent; bad += r.failed; toast(sent + ' அனுப்பியது' + (r.left ? ', ' + r.left + ' மீதி' : '')); if (!r.left || r.busy || !(r.sent + r.failed) || r.failed > 2) { if (r.error) toast('Error: ' + r.error); break; } } } catch (e) { toast(e.message); }
    S.sending = false; load();
  });
  $('iv').onclick = () => send('invite', 'invitation', d.invite); $('th').onclick = () => send('thanks', 'thank-you message', d.thanks);
  $('main').querySelectorAll('[data-p]').forEach(b => b.onclick = async () => { b.disabled = true; try { await call('paid', { no: b.dataset.p, yes: true }); load(); } catch (e) { toast(e.message); } });
}
function sure(t, yes) { paint('wait', t, '', '<button class="big" id="y">ஆம், அனுப்பு</button><button class="gh" id="cl">வேண்டாம்</button>'); $('y').onclick = () => { hide(); yes(); }; $('cl').onclick = hide; }

/* ---------- on-spot registration ---------- */
function spot() {
  if ($('sf')) return; const f = (id, l, x) => '<label>' + l + '<input id="' + id + '" autocomplete="off" ' + (x || '') + '></label>';
  $('main').innerHTML = '<div><h1>On-spot registration</h1><p class="mute">புதிதாக வரும் family. 1 நிமிடத்தில் முடியும்.</p></div><form id="sf">' + f('s-name', 'Guest பெயர்', 'required maxlength="60"') + f('s-mobile', 'WhatsApp எண்', 'required type="tel" inputmode="tel" maxlength="16"') +
    '<fieldset><legend>யாருக்கு வரன் தேடுகிறார்கள்?</legend><div class="seg" id="side"><button type="button" data-v="Groom" aria-pressed="false">மணமகன் / Groom</button><button type="button" data-v="Bride" aria-pressed="false">மணமகள் / Bride</button></div></fieldset>' +
    f('s-cand', 'மணமகன் / மணமகள் பெயர்', 'maxlength="60"') + '<div class="two">' + f('s-age', 'வயது', 'type="number" min="18" max="80" inputmode="numeric"') + f('s-city', 'ஊர்', 'maxlength="60"') + '</div><div class="two">' + f('s-edu', 'படிப்பு', 'maxlength="60"') + f('s-job', 'வேலை / தொழில்', 'maxlength="60"') + '</div>' + f('s-comm', 'Community <small>விருப்பம் இருந்தால் மட்டும்</small>', 'maxlength="60"') +
    '<div class="two"><label>RM<select id="s-rm"><option value="">பிறகு முடிவு செய்யலாம்</option>' + S.rms.map(r => '<option>' + esc(r) + '</option>').join('') + '</select></label><label>எப்படித் தெரியும்?<select id="s-from"><option></option><option>Friend / Family</option><option>RM</option><option>Social media</option><option>Newspaper / TV</option><option>Other</option></select></label></div>' +
    '<label>எத்தனை பேர் வந்திருக்கிறார்கள்?<select id="s-n">' + Array.from({ length: 15 }, (_, i) => '<option>' + (i + 1) + '</option>').join('') + '</select></label><label class="ck"><input type="checkbox" id="s-ok"><span>Dream Alliance என்னை WhatsApp மற்றும் phone-ல் தொடர்புகொள்ள சம்மதம்</span></label><button class="go" id="s-go">Register செய்து உள்ளே அனுமதி</button><p id="s-msg" class="pend" role="alert"></p></form>';
  let side = '', id = uid(); $('side').onclick = e => { if (!e.target.dataset.v) return; side = e.target.dataset.v; $('side').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === side)); };
  $('sf').onsubmit = async e => {
    e.preventDefault(); const v = k => $('s-' + k).value.trim();
    if (!side) return $('s-msg').textContent = 'மணமகன் அல்லது மணமகள் தேர்வு செய்யவும்'; if (!$('s-ok').checked) return $('s-msg').textContent = 'Guest சம்மதம் தேவை';
    $('s-go').disabled = true; $('s-msg').textContent = 'பதிவாகிறது…';
    try {
      const r = await call('walkin', { id, f: { name: v('name'), mobile: v('mobile'), side, cand: v('cand'), age: v('age'), city: v('city'), edu: v('edu'), job: v('job'), comm: v('comm'), rm: v('rm'), from: v('from'), persons: v('n'), ok: true } }, 20000);
      $('sf').remove(); if (r.exists) { toast('இந்த எண் ஏற்கெனவே உள்ளது'); spot(); return result(r.guest.state, r.guest); }
      if (!S.g.some(g => g.no === r.guest.no)) S.g.push(r.guest); beep(true);
      if (r.guest.in) { paint('done', 'Welcome!', 'Register ஆகிவிட்டது', who(r.guest) + '<p class="sub" id="wl">Welcome message அனுப்புகிறது…</p><button id="cl">அடுத்த guest</button>'); $('cl').onclick = () => { hide(); spot(); }; call('welcome', { no: r.guest.no }).then(() => $('wl') && ($('wl').textContent = 'WhatsApp-ல் welcome message போனது'), er => $('wl') && ($('wl').textContent = 'Welcome message போகவில்லை: ' + er.message)); }
      else { spot(); result(r.guest.state, r.guest); }
    } catch (er) { if ($('s-go')) { $('s-go').disabled = false; $('s-msg').textContent = er.message; } else toast(er.message); }
  };
}

/* ---------- scan ---------- */
function scan() {
  if ($('cam')) return lastLine();
  $('main').innerHTML = '<div id="cam"><video id="vid" playsinline muted hidden></video><div class="f" id="fr" hidden></div><div class="m" id="cm"><p>Guest-ன் QR-ஐ scan செய்ய camera-வைத் திறக்கவும்</p><button class="gold" id="on">Camera திற</button></div></div><div id="demoScan"></div><label class="file">QR-ஐ photo எடுத்து scan செய்<input id="shot" type="file" accept="image/*" capture="environment" aria-label="Scan from a photo"></label><label>QR இல்லையா? பெயர், entry number அல்லது mobile கடைசி 4 எண்<input id="q" type="search" autocomplete="off"></label><div id="hits"></div><div class="lastl" id="ll" hidden><span id="lt"></span><button id="un">Undo</button></div><p class="off" id="of" hidden></p>';
  $('on').onclick = startCam; $('shot').onchange = photo; lastLine(); if (demo) demo.scan(onCode);
  $('q').oninput = () => { const q = $('q').value.trim().toLowerCase().replace(/\s/g, ''); $('hits').innerHTML = q.length < 2 ? '' : S.g.filter(g => (g.name + g.no + g.elite + g.last4).toLowerCase().replace(/\s/g, '').includes(q)).slice(0, 8).map(g => row(g, 'button', ' data-k="' + esc(g.no) + '"')).join('') || '<p class="mute">கிடைக்கவில்லை. On-spot-ல் register செய்யலாம்.</p>'; };
  $('hits').onclick = e => { const b = e.target.closest('button'); if (b) look({ no: b.dataset.k }); };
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
  while (queue.length) { const q = queue[0]; try { const r = await call('admit', q, 15000); if (!r.done) clash.push(q.no); queue.shift(); } catch (e) { if (e.net || e.busy || e.pin) break; clash.push(q.no); queue.shift(); } saveQ(); }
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
    const c = await nat(v) || (stream ? decode(v, v.videoWidth, v.videoHeight, turn++ % 3 ? 640 : 960) : ''), now = Date.now();
    // The QR just handled may still be in front of the camera: wait until it has been away for 2 seconds.
    if (S.busy || !stream) { /* already handling one */ } else if (c && c === seen.code && now - seen.at < 2000) seen.at = now; else if (c) { seen = { code: c, at: now }; onCode(c); }
  }
  setTimeout(tick, 120);
}
async function photo(e) {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return; const im = new Image(), u = URL.createObjectURL(f);
  im.onload = async () => { const w = im.naturalWidth, h = im.naturalHeight; let c = await nat(im); for (const m of [900, 1600, 500]) if (!c || isMap(c)) c = decode(im, w, h, m, true) || c; if (!c || isMap(c)) c = decode(im, w, h / 2, 1100, true, h / 2) || c; URL.revokeObjectURL(u); c ? onCode(c) : toast('Photo-வில் QR தெரியவில்லை. அருகில் வைத்து மீண்டும் எடுக்கவும்.'); };
  im.onerror = () => toast('இந்த photo-வைத் திறக்க முடியவில்லை'); im.src = u;
}
function onCode(c) { if (S.busy) return; if (isMap(c)) { beep(false); paint('map', 'Location QR', 'இது hotel-க்கு வழி காட்டும் QR. கீழே Entry Pass-ல் உள்ள பெரிய QR-ஐ scan செய்யவும்.', '<button id="cl">அடுத்த scan</button>'); $('cl').onclick = hide; return; } look({ code: c }); }

/* ---------- result ---------- */
let timer, au;
function beep(ok) { try { au = au || new (window.AudioContext || window.webkitAudioContext)(); const o = au.createOscillator(), g = au.createGain(); o.frequency.value = ok ? 1100 : 260; g.gain.value = .2; o.connect(g).connect(au.destination); o.start(); o.stop(au.currentTime + (ok ? .13 : .45)); } catch (e) {} try { navigator.vibrate && navigator.vibrate(ok ? 90 : [180, 80, 180]); } catch (e) {} }
function hide() { clearTimeout(timer); seen.at = Date.now(); $('res').hidden = true; S.busy = false; }
function paint(c, t, s, b) { S.busy = true; clearTimeout(timer); const r = $('res'); r.className = c; r.hidden = false; r.innerHTML = '<h2>' + esc(t) + '</h2><p class="sub">' + esc(s) + '</p>' + (b || ''); }
const who = g => '<p class="nm">' + esc(g.name) + '</p><p class="sub">' + esc([no(g.no), g.elite].filter(Boolean).join(' · ')) + (g.rm ? '<br>RM ' + esc(g.rm) : '') + '</p>';
/* The list is already on the phone, so a good pass is recognised at once. The Sheet still has the last word. */
async function look(q) {
  S.busy = true; let g = null; if (S.fresh) { const h = q.code ? await hash(q.code) : ''; g = S.g.find(x => q.code ? x.h === h : x.no === q.no) || null; }
  if (g && g.state === 'valid') return result('valid', g); paint('wait', 'சரிபார்க்கிறது…', '', g ? who(g) : '');
  try { const r = await call('check', q, S.fresh ? 6000 : 25000); result(r.state, r.guest); } catch (e) { if (e.net && S.fresh) return result(g ? g.state : 'invalid', g); hide(); toast(e.message); }
}
function result(st, g, late) {
  if (st === 'valid' || late) {
    const id = uid(), pick = n => '<button data-n="' + n + '">' + n + '</button>'; beep(true);
    paint('valid', late ? 'கூடுதல் family' : '✓ Valid', late ? 'இன்னும் எத்தனை பேர் வந்தார்கள்?' : 'Welcome to Elite Families Meet', who(g) + (late ? '' : '<p class="sub">எத்தனை பேர் வந்திருக்கிறார்கள்?' + (g.booked ? ' (booking ' + g.booked + ')' : '') + '</p>') + '<div class="nums">' + [1, 2, 3, 4, 5, 6, 7, 8].map(pick).join('') + '</div><button class="gh" id="cl">Cancel</button><p id="er" role="alert"></p>');
    $('cl').onclick = hide; $('res').querySelector('.nums').onclick = async e => { const n = +e.target.dataset.n; if (!n) return; $('res').querySelectorAll('button').forEach(b => b.disabled = true); $('er').textContent = 'பதிவாகிறது…'; try { await admit(g, n, id, late); } catch (x) { $('res').querySelectorAll('button').forEach(b => b.disabled = false); $('er').textContent = x.message; } };
    return;
  }
  beep(false); const T = { in: ['Already entered', 'இந்த QR ஏற்கெனவே பயன்படுத்தப்பட்டது'], invalid: ['Not valid', 'இது செல்லாத QR'], cancelled: ['Cancelled', 'இந்த pass ரத்து செய்யப்பட்டது'], unpaid: ['Payment pending', 'Help desk-க்கு அனுப்பவும்'] }[st];
  paint(st, T[0], T[1], (g ? who(g) : '') + (st === 'in' ? '<p class="sub">' + g.in + ' பேர் · ' + time(g.at) + (g.gate ? ' · ' + esc(g.gate) : '') + '</p>' : '') + '<button id="cl">அடுத்த scan</button>' + (st === 'in' ? '<button class="gh" id="lt2">அதே family-ல் இன்னும் சிலர் வந்தார்கள்</button>' : ''));
  $('cl').onclick = hide; if ($('lt2')) $('lt2').onclick = () => result('valid', g, true);
}
async function admit(g, n, id, late) {
  const q = { no: g.no, n, id, late: !!late, at: Date.now() }; let x = g, off = false;
  try { const r = await call('admit', q, 6000); if (!r.done) return result(r.state, r.guest); x = r.guest; const i = S.g.findIndex(y => y.no === g.no); if (i >= 0) S.g[i] = x; }
  // No network: accept from the list on this phone and record it later. The same ID is never counted twice.
  catch (e) { if (!e.net || !S.fresh) throw e; queue.push(q); x = bump(g.no, n) || g; off = true; }
  S.last = { id, name: g.name, n }; lastLine(); if ($('q')) { $('q').value = ''; $('hits').innerHTML = ''; } beep(true);
  paint('done', 'Welcome!', n + ' பேர் உள்ளே', who(x) + (off ? '<p>Network இல்லை. Phone-ல் சேமிக்கப்பட்டது.</p>' : '') + '<button id="cl">அடுத்த scan</button>'); $('cl').onclick = hide; timer = setTimeout(hide, 2200);
}

window.APP = { S, load, stopCam, go(k) { key = k; S.tab = ''; S.open = null; stopCam(); $('toast').hidden = true; scrollTo(0, 0); load(true); } };
if (demo) demo.bar();
load(true).then(flush);
}
