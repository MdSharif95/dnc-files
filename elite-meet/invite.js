/* Draws the guest's own invitation: the event card with the entry number, and an entry pass with the QR. */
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
    // WhatsApp lays its message text over the bottom of an opened picture, so the pass sits in the middle, below the title.
    const A = 629, B = 752, T = 540, id = g.no.replace(/^([A-Z]+)(\d)/, '$1 $2'); cv.width = 1080; cv.height = A + T + im.height - B; const c = cv.getContext('2d');
    c.drawImage(im, 0, 0, 1080, A, 0, 0, 1080, A); c.drawImage(im, 0, B, 1080, im.height - B, 0, A + T, 1080, im.height - B);
    const l = c.createLinearGradient(0, A, 1080, A + T); l.addColorStop(0, '#3d1152'); l.addColorStop(.55, '#6f1e7b'); l.addColorStop(1, '#a00a4c'); c.fillStyle = l; c.fillRect(0, A, 1080, T);
    c.fillStyle = '#e8c878'; c.fillRect(0, A, 1080, 5); c.fillRect(0, A + T - 5, 1080, 5); c.strokeStyle = '#e8c878'; c.lineWidth = 1.5; c.strokeRect(22, A + 22, 1036, T - 44);
    qr(c, g.code, 56, A + 50, 440); c.textAlign = 'left';
    c.fillStyle = '#f3d998'; c.font = '500 34px Poppins'; c.fillText('Entry Pass', 540, A + 92);
    c.fillStyle = '#fff'; fit(c, ((g.title || '') + ' ' + g.name).trim(), 540, A + 164, 490, 56, '600 #px Lora, TamS');
    c.fillStyle = '#f3d998'; c.font = '500 28px Poppins'; c.fillText('Your Entry Number', 540, A + 226); c.font = '700 76px Lora'; c.fillText(id, 540, A + 302);
    c.fillStyle = '#fff'; c.font = '400 29px Poppins'; c.fillText('Admits you and your family', 540, A + 368); c.fillText('Show this QR at the entrance', 540, A + 408);
    c.fillStyle = '#f3d998'; c.font = '500 29px Poppins, Tam'; c.fillText('உள்ளே வரும்போது', 540, A + 456); c.fillText('இந்த QR-ஐக் காட்டவும்', 540, A + 494);
    return cv;
  }
  return { draw, qr };
})();
