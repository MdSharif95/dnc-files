/* Demo only (?demo). Invented guests, nothing is sent or saved. Follows the same rules as the real service. */
window.DEMO = (() => {
  const day = h => Date.UTC(2026, 11, 20, 0, 0) + (h - 5.5) * 3600000, RM = ['Divya', 'Saranya', 'Anand', 'Priya', 'Saravanan'];
  const N = [['Karthik Raman', 'Groom', 4, 9.35], ['Lakshmi Narayanan', 'Bride', 3, 9.42], ['Priya Sundar', 'Bride', 2, 9.55], ['Arvind Krishnan', 'Groom', 5, 9.62], ['Meenakshi Sekar', 'Bride', 3, 9.7], ['Senthil Kumar', 'Groom', 4, 9.8], ['Revathi Mohan', 'Bride', 2, 9.95], ['Vignesh Babu', 'Groom', 3, 10.05], ['Anitha Rajan', 'Bride', 4, 10.1], ['Gokul Prasad', 'Groom', 2, 10.3], ['Deepa Venkat', 'Bride', 5, 10.55], ['Harish Natarajan', 'Groom', 3, 10.7], ['Kavya Srinivasan', 'Bride', 0], ['Rajesh Iyer', 'Groom', 0], ['Nithya Balan', 'Bride', 0], ['Suresh Chandran', 'Groom', 0], ['Janani Murali', 'Bride', 0], ['Ashwin Varma', 'Groom', 0], ['Swathi Ganesh', 'Bride', 0], ['Manoj Pandian', 'Groom', 0]];
  let clock = day(10.75);
  const G = N.map((a, i) => ({ no: 'RD' + (101 + i), elite: 'DAE' + (2041 + i * 7), name: a[0], rm: RM[i % 5], spot: false, side: a[1], booked: 0, in: a[2], at: a[3] ? day(a[3]) : 0, gate: a[2] ? 'Gate ' + (1 + i % 2) : '', paid: i !== 19, mobile: '98xxx x' + (2041 + i * 137), code: 'DADEMO' + (i + 11).toString(36).toUpperCase().padStart(3, '0') + 'ROYALELITEMEET' + (7919 * (i + 3)).toString(36).toUpperCase().padStart(9, 'X').slice(0, 9), inv: i < 18 ? 'Sent' : '', card: i < 18, thanks: false }));
  const log = {}, st = g => !g ? 'invalid' : !g.paid ? 'unpaid' : g.in ? 'in' : 'valid', hx = async s => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].slice(0, 12).map(x => x.toString(16).padStart(2, '0')).join('');
  const v = async g => g && Object.assign({}, g, { state: st(g), last4: g.mobile.slice(-4), h: await hx(g.code), code: g.paid ? g.code : '' });
  const ME = { super: ['super', 'Sharif'], head: ['head', 'Management'], rm: ['rm', 'Divya'], gate: ['gate', 'Gate 1'] }; let role = 'head';
  const f = q => G.find(x => q.code ? x.code === q.code : x.no === q.no), now = () => clock += 60000;
  return {
    G, day, setClock: c => clock = c,
    async api(q) {
      await new Promise(r => setTimeout(r, 120)); const g = f(q);
      if (q.action === 'data') { const L = role === 'rm' ? G.filter(x => x.rm === 'Divya') : G; return { ok: true, role: ME[role][0], name: ME[role][1], rms: RM, due: { invite: G.filter(x => x.paid && !x.spot && x.inv !== 'Sent').length, thanks: G.filter(x => x.in && !x.thanks).length }, guests: await Promise.all(L.map(v)) }; }
      if (q.action === 'check') return { ok: true, state: st(g), guest: await v(g) };
      if (q.action === 'admit') { if (st(g) !== 'valid' && !(st(g) === 'in' && q.late)) return { ok: true, done: false, state: st(g), guest: await v(g) }; if (!g.in) { g.at = now(); g.gate = 'Gate 1'; } g.in += q.n; log[q.id] = [g, q.n]; return { ok: true, done: true, guest: await v(g) }; }
      if (q.action === 'undo') { const e = log[q.id]; if (e) { e[0].in -= e[1]; if (!e[0].in) e[0].at = 0; delete log[q.id]; } return { ok: true }; }
      if (q.action === 'walkin') { const w = { no: 'OS' + String(G.filter(x => x.spot).length + 1).padStart(2, '0'), elite: '', name: q.f.name, rm: q.f.rm, spot: true, side: q.f.side, booked: 0, in: +q.f.persons, at: now(), gate: 'On-spot', paid: true, mobile: q.f.mobile.replace(/\D/g, ''), code: 'DADEMOSPOT' + Date.now(), inv: '', thanks: false }; G.push(w); return { ok: true, guest: await v(w) }; }
      if (q.action === 'batch') { const L = G.filter(x => q.kind === 'thanks' ? x.in && !x.thanks : x.paid && !x.spot && x.inv !== 'Sent'); L.forEach(x => q.kind === 'thanks' ? x.thanks = true : x.inv = 'Sent'); return { ok: true, sent: L.length, failed: 0, left: 0 }; }
      if (q.action === 'paid') g.paid = true; if (q.action === 'card') g.card = true; if (q.action === 'rmSend') g.inv = 'Sent'; return { ok: true };
    },
    role(r) { role = r; APP.go(r); this.bar(); },
    bar() { const b = document.getElementById('demoBar'); b.hidden = false; b.innerHTML = '<span>Demo</span>' + [['head', 'Admin'], ['rm', 'RM'], ['gate', 'Gate'], ['super', 'Console']].map(x => '<button data-r="' + x[0] + '" aria-pressed="' + (x[0] === role) + '">' + x[1] + '</button>').join(''); b.onclick = e => { if (e.target.dataset.r) this.role(e.target.dataset.r); }; },
    scan(cb) {
      const d = document.getElementById('demoScan'), free = G.find(x => st(x) === 'valid'); d.innerHTML = '<p class="mute">Demo: ஒரு sample-ஐத் தொடுங்கள், அது scan ஆகும்</p><div class="seg">' + [['ok', 'Valid'], ['in', 'வந்தவர்'], ['pay', 'Payment'], ['bad', 'Fake']].map(x => '<button data-x="' + x[0] + '">' + x[1] + '</button>').join('') + '</div>';
      d.onclick = async e => { const k = e.target.dataset.x; if (!k) return; const g = k === 'ok' ? G.find(x => st(x) === 'valid') : k === 'in' ? G[0] : G.find(x => !x.paid) || G[19]; await this.show(k === 'bad' ? 'FAKE-PASS-0001' : g.code, cb, k === 'bad' ? null : g); };
    },
    /* Draws the guest's real pass in the camera box and reads it back with the same reader. */
    async show(code, cb) {
      const box = document.getElementById('cam'), c = document.createElement('canvas'); c.width = c.height = 560; const x = c.getContext('2d'); x.fillStyle = '#3d1152'; x.fillRect(0, 0, 560, 560); INVITE.qr(x, code, 90, 90, 380);
      box.prepend(c); document.getElementById('cm').hidden = true; document.getElementById('fr').hidden = false; const r = jsQR(x.getImageData(0, 0, 560, 560).data, 560, 560);
      await new Promise(y => setTimeout(y, 700)); if (r) cb(r.data); setTimeout(() => { c.remove(); if (document.getElementById('cm')) { document.getElementById('cm').hidden = false; document.getElementById('fr').hidden = true; } }, 500);
    }
  };
})();
