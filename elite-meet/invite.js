/* Draws the guest's own invitation: the event card with the entry number, and an entry pass with the QR below it. */
const INVITE = (() => {
  let base;
  const load = () => base || (base = new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = 'img/invite.jpg'; }));
  function qr(c, text, x, y, size) {
    const q = qrcode(0, 'M'); q.addData(text); q.make(); const n = q.getModuleCount(), k = Math.floor(size / (n + 6)), o = Math.floor((size - n * k) / 2);
    c.fillStyle = '#fff'; c.beginPath(); c.roundRect ? c.roundRect(x, y, size, size, 22) : c.rect(x, y, size, size); c.fill(); c.fillStyle = '#16051d';
    for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) if (q.isDark(a, b)) c.fillRect(x + o + b * k, y + o + a * k, k, k);
  }
  function fit(c, t, x, y, w, px, font) { do { c.font = font.replace('#', px); px -= 2; } while (c.measureText(t).width > w && px > 18); c.fillText(t, x, y); }
  async function draw(cv, g) {
    const im = await load(); await Promise.all(['600 40px Lora', '700 40px Lora', '500 30px Poppins', '600 30px Tam', '600 40px TamS'].map(f => document.fonts.load(f, 'Aஅ')));
    cv.width = 1080; cv.height = 1920; const c = cv.getContext('2d'); c.drawImage(im, 0, 0);
    let l = c.createLinearGradient(0, 680, 0, 730); l.addColorStop(0, '#f8e7ae'); l.addColorStop(1, '#ecc76a');
    c.textAlign = 'center'; c.fillStyle = l; fit(c, g.no.replace(/^([A-Z]+)(\d)/, '$1 $2'), 571, 720, 170, 46, '600 #px Poppins');
    l = c.createLinearGradient(0, 1350, 1080, 1920); l.addColorStop(0, '#3d1152'); l.addColorStop(.55, '#6f1e7b'); l.addColorStop(1, '#a00a4c'); c.fillStyle = l; c.fillRect(0, 1350, 1080, 570);
    c.strokeStyle = '#e8c878'; c.lineWidth = 3; c.strokeRect(24, 1374, 1032, 522); c.lineWidth = 1; c.strokeRect(34, 1384, 1012, 502);
    qr(c, g.code, 66, 1415, 440); c.textAlign = 'left';
    c.fillStyle = '#f3d998'; c.font = '500 34px Poppins'; c.fillText('Entry Pass', 548, 1466);
    const t = g.title || '', dy = t ? 24 : 0; if (t) { c.font = '500 30px Poppins'; c.fillStyle = '#fff'; c.fillText(t, 548, 1508); }
    c.fillStyle = '#fff'; fit(c, t ? g.raw : g.name, 548, 1540 + dy, 470, 58, '600 #px Lora, TamS');
    c.fillStyle = '#f3d998'; c.font = '700 74px Lora'; c.fillText(g.no.replace(/^([A-Z]+)(\d)/, '$1 $2'), 548, 1640 + dy / 2);
    c.fillStyle = '#fff'; c.font = '400 29px Poppins'; c.fillText('Admits you and your family', 548, 1712); c.fillText('Show this QR at the entrance', 548, 1757);
    c.fillStyle = '#f3d998'; c.font = '500 29px Poppins, Tam'; c.fillText('உள்ளே வரும்போது', 548, 1816); c.fillText('இந்த QR-ஐக் காட்டவும்', 548, 1857);
    return cv;
  }
  return { draw, qr };
})();
