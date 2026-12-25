// Kargo dağıtımı: sokak kayar, müşteri işaretli bölgeye girince paket atılır. Paket sayısı müşteri sayısı kadardır, boşa atılan geri gelmez.
const Kargo = (() => {
  const W = 800, H = 440, N = 8, RX = 190, ZONE = RX + 150, FULL = 36, NEAR = 88, FLY = 0.38;
  // Müşterinin bölge merkezine uzaklığına göre isabet.
  const judge = dx => Math.abs(dx) <= FULL ? 1 : Math.abs(dx) <= NEAR ? 0.6 : 0;
  function play(cv, o) { // o: pic, map, tick(durum), end(başarı, isabet), sound(ad)
    const g = cv.getContext('2d'), st = { left: N, sum: 0, hits: 0, done: false };
    const people = []; let at = 980; for (let i = 0; i < N; i++) { people.push({ x: at, got: 0, over: false }); at += 430 + Math.random() * 260; }
    let road = 0, time = 0, last = 0, wait = 0, throwT = -9, over = 0, raf = 0, packs = [], notes = [];
    const skill = () => st.sum / N;
    const resize = () => { const r = cv.getBoundingClientRect(), k = Math.min(2, devicePixelRatio || 1); cv.width = Math.max(1, Math.round(r.width * k)); cv.height = Math.max(1, Math.round(r.height * k)); };
    const spr = (k, x, foot, h) => { const q = o.map[k], w = h * q[2] / q[3]; if (o.pic.sprites.naturalWidth) g.drawImage(o.pic.sprites, q[0], q[1], q[2], q[3], x - w / 2, foot - h, w, h); };
    function toss() {
      if (st.done || !st.left || wait > 0) return;
      st.left--; wait = 0.32; throwT = time;
      const p = people.filter(v => !v.got && !v.over).sort((a, b) => Math.abs(a.x - ZONE) - Math.abs(b.x - ZONE))[0], v = p ? judge(p.x - ZONE) : 0;
      if (v) { p.got = v; st.sum += v; st.hits++; }
      packs.push({ t: time, p: v ? p : null, x: ZONE }); notes.push({ t: time, text: v === 1 ? 'Tam isabet' : v ? 'Yakın' : p && p.x > ZONE ? 'Erken' : 'Geç', color: v === 1 ? '#3fe3d2' : v ? '#ffcb77' : '#ff7a90' });
      o.sound(v ? 'food' : 'break'); o.tick(st, skill());
    }
    function finish() { if (st.done) return; st.done = true; cancelAnimationFrame(raf); removeEventListener('resize', resize); o.end(skill(), st.hits); }
    function frame(t) {
      if (st.done) return; raf = requestAnimationFrame(frame);
      const dt = last ? Math.min(0.05, (t - last) / 1000) : 0; last = t; time += dt; wait -= dt;
      const gone = people.filter(p => p.x < ZONE).length, v = 235 + gone * 24; road += v * dt;
      for (const p of people) { p.x -= v * dt; if (!p.got && !p.over && p.x < ZONE - NEAR) { p.over = true; notes.push({ t: time, text: 'Kaçtı', color: '#ff7a90' }); o.tick(st, skill()); } }
      if (people.every(p => p.got || p.over) || !st.left) { over += dt; if (over > 1.1) return finish(); }
      draw();
    }
    function draw() {
      const k = Math.max(cv.width / W, cv.height / H); g.setTransform(k, 0, 0, k, 0, (cv.height - H * k) / 2);
      g.fillStyle = '#5b4a86'; g.fillRect(0, 0, W, H);
      const iw = 840, im = o.pic.sokak, n0 = Math.floor(road / iw); // karo aynalanarak dizilir, ek yeri görünmez
      if (im.naturalWidth) for (let n = n0; n * iw - road < W; n++) { const x = n * iw - road; g.save(); if (n % 2) { g.translate(x + iw, 0); g.scale(-1, 1); } else g.translate(x, 0); g.drawImage(im, 0, -84, iw + 1, 560); g.restore(); }
      if (im.naturalWidth) { // tuval basık olduğu için resmin kendi bulutları kesilir; gök düz çizilir, bulutlar küçük ve yavaş geçer
        g.drawImage(im, 0, 150, 1200, 6, 0, 0, W, 18);
        for (let x = -(road * 0.25 % 420); x < W; x += 420) g.drawImage(im, 0, 34, 1200, 112, x, 2, 421, 39);
      }
      const now = people.some(p => !p.got && !p.over && judge(p.x - ZONE) === 1);
      g.fillStyle = 'rgba(255,203,119,.38)'; g.beginPath(); g.ellipse(ZONE, 346, NEAR, 15, 0, 0, 7); g.fill();
      g.fillStyle = now ? 'rgba(63,227,210,.95)' : 'rgba(63,227,210,.55)'; g.beginPath(); g.ellipse(ZONE, 346, FULL, 11, 0, 0, 7); g.fill();
      for (const p of people) if (p.x > -90 && p.x < W + 90) {
        const land = packs.find(q => q.p === p), happy = land && time - land.t > FLY; g.globalAlpha = p.over ? 0.55 : 1;
        spr(happy ? 'sevinen' : 'bekleyen', p.x, 348 - (happy ? Math.abs(Math.sin(time * 9)) * 9 : 0), 138); g.globalAlpha = 1;
      }
      spr(time - throwT < 0.3 ? 'kuryeAt' : 'kurye', RX, 430 + Math.sin(time * 15) * 1.6, 186);
      packs = packs.filter(q => time - q.t < (q.p ? FLY : 1.2));
      for (const q of packs) { const f = Math.min(1, (time - q.t) / FLY), tx = q.p ? q.p.x : q.x, x = RX + 30 + (tx - RX - 30) * f, y = 305 + ((q.p ? 285 : 352) - 305) * f - Math.sin(f * Math.PI) * 85; if (!q.p && f === 1) q.x -= 5; g.save(); g.translate(x, y); g.rotate(f * 5); spr('koli', 0, 20, 40); g.restore(); }
      notes = notes.filter(q => time - q.t < 0.8); g.textAlign = 'center'; g.font = '700 30px Saira,sans-serif'; g.lineWidth = 6; g.lineJoin = 'round'; g.strokeStyle = '#1a1433';
      for (const q of notes) { const f = (time - q.t) / 0.8, y = 176 - f * 36; g.globalAlpha = 1 - f * f; g.strokeText(q.text, ZONE, y); g.fillStyle = q.color; g.fillText(q.text, ZONE, y); g.globalAlpha = 1; }
    }
    resize(); addEventListener('resize', resize); o.tick(st, 0); raf = requestAnimationFrame(frame);
    return { toss, stop: finish, people, ZONE };
  }
  return { play, judge, N };
})();
