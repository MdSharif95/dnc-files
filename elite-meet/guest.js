/* Guest phone: countdown, interested profiles, feedback.
   #g…      the guest's own link       #g….fb  straight to the feedback form       #form  QR on the printed form: asks the ID first */
window.GUEST = (() => {
  const $ = id => document.getElementById(id), esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const mem = { get(k) { try { return localStorage.getItem('em-' + k) || ''; } catch (e) { return ''; } }, set(k, v) { try { localStorage.setItem('em-' + k, v); } catch (e) {} } };
  const sid = new URLSearchParams(location.search).get('s') || window.SID || '';
  let g = '', form = false, fbOnly = false, D = null, skew = 0, tick, poll, side = 'all', q = '', run = 0;
  /* the Tamil pages greet in Tamil */
  const ta = s => String(s || '').replace(/^Thirumigu /, 'திருமிகு ').replace(/^Thirumathi /, 'திருமதி ').replace(/^Thiru /, 'திரு ').replace(/^Selvi /, 'செல்வி ').replace(/^Selvan /, 'செல்வன் ');
  const no = s => String(s).replace(/^([A-Z]+)(\d)/, '$1 $2'), now = () => Date.now() + skew, nap = ms => new Promise(r => setTimeout(r, ms));
  /* 150 phones may call together. A busy answer is tried again after a short, uneven wait. */
  async function call(action, d) {
    for (let i = 0; ; i++) {
      let r;
      if (window.DEMO) r = await DEMO.api(Object.assign({ action, g }, d));
      else try {
        if (!/^[\w-]{20,}$/.test(sid)) throw 0; const ac = new AbortController(), t = setTimeout(() => ac.abort(), 25000);
        r = await (await fetch('https://script.google.com/macros/s/' + sid + '/exec', { method: 'POST', body: JSON.stringify(Object.assign({ action, g }, d)), signal: ac.signal })).json(); clearTimeout(t);
      } catch (e) { r = { busy: true, error: 'Network பிரச்சனை. மீண்டும் முயற்சிக்கவும்.' }; }
      if (r.ok) { if (r.now) skew = r.now - Date.now(); return r; }
      if (!r.busy || i >= 4) throw Object.assign(new Error(r.error || 'Error'), r); await nap(800 * (i + 1) + Math.random() * 1800);
    }
  }
  const hero = (t, s) => '<div class="hero"><h1>' + t + '</h1><p>' + s + '</p></div>';
  function me(t) { $('me').innerHTML = t ? '<b>' + esc(t) + '</b>' + esc(D && D.id ? no(D.id) : '') : ''; }
  function ask(t, s, b) { const r = $('res'); r.className = 'wait'; r.hidden = false; r.innerHTML = '<h2>' + t + '</h2><p class="sub">' + s + '</p>' + b; }
  const shut = () => { $('res').hidden = true; };

  async function start(key) {
    const my = ++run; clearInterval(tick); clearInterval(poll); shut(); form = key === 'form'; fbOnly = /\.fb$/.test(key); g = form ? mem.get('form') : key.replace(/\.fb$/, ''); D = null; me(''); $('nav').hidden = true;
    if (form && !g) return askId(); await load(my);
  }
  async function load(my) {
    try { const r = await call('gMe'); if (my !== run) return; D = r; D.name = ta(D.name); me(D.name); draw(); }
    catch (e) { if (my !== run) return; if (form && e.gone) { mem.set('form', ''); g = ''; return askId(); } $('main').innerHTML = '<div class="load"><h2>' + esc(e.message) + '</h2><br><button class="go" id="re">மீண்டும் முயற்சி</button></div>'; $('re').onclick = () => load(run); }
  }
  /* the printed form's QR is the same for everyone, so the guest says who they are once */
  function askId() {
    $('main').innerHTML = hero('Elite Families Meet', 'Interested profiles') + '<div class="step"><h2>உங்கள் RD ID-ஐப் போடவும்</h2><p>Invitation-ல் உள்ள Entry Number. உதாரணம்: RD 101</p><input id="gid" autocomplete="off" autocapitalize="characters" aria-label="உங்கள் RD ID" placeholder="RD" style="font-size:24px;text-align:center"><button class="go" id="gok">தொடரவும்</button><p class="pend" id="gm" role="alert"></p></div>';
    const go = async () => {
      const v = $('gid').value.trim(); if (!v) return; $('gok').disabled = true; $('gm').textContent = 'சரிபார்க்கிறது…'; let dev = mem.get('dev'); if (!dev) mem.set('dev', dev = Array.from(crypto.getRandomValues(new Uint8Array(8)), x => x.toString(16).padStart(2, '0')).join(''));
      try {
        const r = await call('gForm', { no: v, dev }); $('gm').textContent = ''; $('gok').disabled = false;
        ask(esc(ta(r.name)), 'ID ' + esc(no(r.id)) + '<br>இது நீங்கள்தானா? ஆம் என்றால் இந்த phone இந்த ID-க்கு lock ஆகும்.', '<button id="y">ஆம், நான்தான்</button><button class="gh" id="n">இல்லை, ID தவறு</button>');
        $('y').onclick = () => { g = r.g; mem.set('form', g); shut(); load(run); }; $('n').onclick = () => { shut(); $('gid').select(); };
      } catch (e) { $('gm').textContent = e.message; $('gok').disabled = false; }
    };
    $('gok').onclick = go; $('gid').onkeydown = e => { if (e.key === 'Enter') go(); };
  }
  function draw() {
    clearInterval(tick); clearInterval(poll); if (fbOnly || D.phase === 'after') return feedback(); if (D.phase === 'before') return count(); if (D.wait) return wait(); profiles();
  }
  function count() {
    $('main').innerHTML = hero('வணக்கம், ' + esc(D.name), 'Royal Matchmaking · Elite Families Meet') + '<div style="text-align:center;display:grid;gap:14px"><h2>Profiles பக்கம் திறக்க இன்னும்</h2><div class="cd" id="cd" role="timer"></div><p>' + new Date(D.open).toLocaleString('en-IN', { weekday: 'long', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'Asia/Kolkata' }) + '</p></div><div class="step"><h2>எப்படிப் பயன்படுத்துவது?</h2><p>1. Meeting தொடங்கியதும் இந்தப் பக்கம் தானாகத் திறக்கும்.</p><p>2. திரையில் காட்டும் profile பிடித்திருந்தால், அதன் எண்ணை இங்கே தேடுங்கள்.</p><p>3. <b>Interested</b> தொடுங்கள். எங்கள் team உங்களைத் தொடர்புகொள்வார்கள்.</p></div>';
    const f = () => { let s = Math.max(0, Math.ceil((D.open - now()) / 1000)); if (!s) { clearInterval(tick); $('cd').innerHTML = '<p>திறக்கிறது…</p>'; return setTimeout(() => load(run), window.DEMO ? 300 : Math.random() * 12000); } const p = [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60], n = ['நாள்', 'மணி', 'நிமிடம்', 'நொடி']; $('cd').innerHTML = p.map((x, i) => i || x ? '<div><b>' + String(x).padStart(2, '0') + '</b>' + n[i] + '</div>' : '').join(''); };
    f(); tick = setInterval(f, 1000); poll = setInterval(() => { if (document.visibilityState === 'visible' && D.open - now() > 60000) call('gMe').then(r => { if (D && r.open !== D.open) { D = r; D.name = ta(D.name); draw(); } }, () => {}); }, 120000 + Math.random() * 60000);
  }
  function wait() {
    $('main').innerHTML = hero('வணக்கம், ' + esc(D.name), 'Elite Families Meet') + '<div class="step"><h2>முதலில் entry செய்யவும்</h2><p>Reception-ல் உங்கள் QR-ஐக் காட்டுங்கள், அல்லது ID சொல்லுங்கள். உள்ளே வந்ததும் profiles இங்கே தெரியும்.</p><button class="go" id="re">Entry ஆகிவிட்டது, திற</button></div>'; $('re').onclick = () => { $('re').disabled = true; load(run); };
  }
  function profiles() {
        $('main').innerHTML = '<div class="hero"><h1>Interested profiles</h1><p>பிடித்த profile-ன் எண்ணைத் தேடி, Interested தொடுங்கள்</p><div class="n"><b id="pc"></b><span>profiles<br>தேர்வு செய்தீர்கள்</span></div></div><label>Profile எண் அல்லது பெயர்<input id="gq" type="search" inputmode="search" autocomplete="off" value="' + esc(q) + '" placeholder="RD 101"></label>' + '<div class="seg" id="gs"><button data-s="all">எல்லாம்</button><button data-s="my">தேர்வு செய்தவை</button></div>' + '<div id="gl"></div>' + (form ? '<button id="nt">இது என் ID இல்லை</button>' : '');
    $('gq').oninput = () => { q = $('gq').value; rows(); }; $('gs').onclick = e => { if (e.target.dataset.s) { side = e.target.dataset.s; rows(); } }; $('gl').onclick = e => { const b = e.target.closest('[data-p]'); if (b) like(D.list.find(p => p.no === b.dataset.p)); };
    if ($('nt')) $('nt').onclick = () => { mem.set('form', ''); start('form'); }; rows();
    poll = setInterval(() => { if (document.visibilityState === 'visible' && $('res').hidden) call('gMe').then(r => { const ch = r.phase !== D.phase || r.wait !== D.wait || (r.list || []).length !== D.list.length; D = r; D.name = ta(D.name); ch ? draw() : rows(); }, () => {}); }, 90000 + Math.random() * 60000);
  }
  function rows() {
    if (!$('gl')) return; const mine = new Set(D.picks), f = q.toLowerCase().replace(/\s/g, ''); $('pc').textContent = mine.size; $('gs').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.s === side));
    // A number typed in the search looks through every profile, whatever tab is open.
    const num = p => (/^RD\s*(\d+)/i.exec(p.no) || [0, 1e9])[1] * 1; D.list.sort((a, b) => num(a) - num(b)); const L = D.list.filter(p => f ? (p.id + (p.e || '') + p.name).toLowerCase().replace(/\s/g, '').includes(f) : side === 'all' || mine.has(p.no));
    $('gl').innerHTML = L.map(p => '<div class="pf"><div><span class="id">' + esc(no(p.id)) + '</span><b>' + esc(p.name) + '</b><span class="mute">' + esc([p.side === 'Groom' ? 'மணமகன்' : p.side === 'Bride' ? 'மணமகள்' : '', p.age && p.age + ' வயது', p.edu, p.job, p.city].filter(Boolean).join(' · ')) + '</span></div>' + (mine.has(p.no) ? '<span class="did">✓ தேர்வு செய்தீர்கள்</span>' : '<button class="gold" data-p="' + esc(p.no) + '">Interested</button>') + '</div>').join('') || '<p class="load mute">' + (side === 'my' && !f ? 'இன்னும் எதுவும் தேர்வு செய்யவில்லை' : 'இந்த எண்ணில் profile இல்லை') + '</p>';
  }
  function like(p) {
    ask(esc(no(p.id)), '<span class="nm">' + esc(p.name) + '</span><br>இந்த profile-ல் உங்களுக்கு interest இருக்கிறதா?<br>ஆம் கொடுத்த பிறகு மாற்ற முடியாது.', '<button id="y">ஆம், interested</button><button class="gh" id="n">வேண்டாம்</button><p id="er" role="alert"></p>'); $('n').onclick = shut;
    $('y').onclick = async () => {
      $('y').disabled = $('n').disabled = true; $('er').textContent = 'பதிவாகிறது…';
      try { await call('gPick', { to: p.no }); D.picks.push(p.no); rows(); const r = $('res'); r.className = 'done'; r.innerHTML = '<h2>பதிவாகிவிட்டது</h2><p class="nm">' + esc(no(p.id) + ' ' + p.name) + '</p><p class="sub">எங்கள் team உங்களைத் தொடர்புகொள்வார்கள்.</p><button id="c">சரி</button>'; $('c').onclick = shut; setTimeout(() => { if ($('c')) shut(); }, 2500); }
      catch (e) { $('y').disabled = $('n').disabled = false; $('er').textContent = e.message; }
    };
  }
  function feedback() {
    if (D.fb) return thanks(); let n = 0, member = ''; const W = ['', 'சரியில்லை', 'பரவாயில்லை', 'நன்று', 'மிக நன்று', 'அருமை'], a = (id, l, p) => '<label>' + l + '<textarea id="' + id + '" rows="3" maxlength="800" placeholder="' + p + '"></textarea></label>';
    $('main').innerHTML = hero('நன்றி, ' + esc(D.name), 'இன்றைய meeting பற்றி உங்கள் கருத்து') + '<form id="ff"><fieldset><legend>Meeting எப்படி இருந்தது?</legend><div class="stars" id="st">' + [1, 2, 3, 4, 5].map(i => '<button type="button" data-n="' + i + '" aria-label="' + i + ' / 5, ' + W[i] + '">★</button>').join('') + '</div><p id="sw" class="mute" style="text-align:center">ஒரு நட்சத்திரத்தைத் தொடுங்கள்</p></fieldset>' + a('f1', 'எது பிடித்திருந்தது?', '') + a('f2', 'என்ன குறை இருந்தது?', '') + '<fieldset><legend>எங்களுடன் Elite membership-ஐத் தொடர விரும்புகிறீர்களா?</legend><div class="seg" id="fm3">' + [['Yes', 'ஆம், தொடர்கிறேன்'], ['Maybe', 'யோசித்துச் சொல்கிறேன்'], ['No', 'இல்லை']].map(x => '<button type="button" data-m="' + x[0] + '" aria-pressed="false">' + x[1] + '</button>').join('') + '</div></fieldset>' + '<button class="go" id="fs">அனுப்பு</button><p class="pend" id="fm" role="alert"></p></form>';
    $('st').onclick = e => { n = +e.target.dataset.n || n; $('st').querySelectorAll('button').forEach(b => b.classList.toggle('on', +b.dataset.n <= n)); $('sw').textContent = W[n] || ''; };
    $('fm3').onclick = e => { if (!e.target.dataset.m) return; member = e.target.dataset.m; $('fm3').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === member)); };
    $('ff').onsubmit = async e => { e.preventDefault(); $('fs').disabled = true; $('fm').textContent = 'அனுப்புகிறது…'; try { await call('gFb', { f: { rating: n, good: $('f1').value, bad: $('f2').value, member } }); D.fb = true; thanks(); scrollTo(0, 0); } catch (x) { $('fs').disabled = false; $('fm').textContent = x.message; } };
  }
  function thanks() { $('main').innerHTML = hero('மிக்க நன்றி', esc(D.name)) + '<div class="step"><h2>உங்கள் கருத்து பதிவாகிவிட்டது</h2><p>உங்கள் Relationship Manager விரைவில் தொடர்புகொள்வார்.</p><button id="ag">கருத்தை மாற்ற வேண்டுமா?</button></div>'; $('ag').onclick = () => { D.fb = false; feedback(); }; }
  return { start, stop() { run++; clearInterval(tick); clearInterval(poll); } };
})();
