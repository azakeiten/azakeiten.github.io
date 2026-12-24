/* ================================================================
   hitonami.js — 文化祭のはじまり：2,364 人の、人波（festival.html・[data-hitonami]）
   ・絵の 1 人が、2026 年の来場者 1 人ぶん（1 日目 492・2 日目 1,152・3 日目 720）。人の色は、来てくれた日
   ・ならび方は 6 つ。数字は、ちょうどその人数でつくる。文は HTML（.hn-list）にあり、このファイルがなくても読める
   ・さわると、そこからウェーブが広がる。動いていないときは、描くのを止める
   ・見た目は hitonami.css
   ================================================================ */
(function () {
  const root = document.querySelector('[data-hitonami]'); if (!root) return;
  const stage = root.querySelector('.hn-stage'), items = [...root.querySelectorAll('.hn-list > li')], reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const DAY = [492, 1152, 720], N = 2364, COL = ['#2c7d69', '#d4452d', '#e2a11c'], FROM = [0, 492, 1644];
  const cv = document.createElement('canvas'), g = cv.getContext('2d'); cv.setAttribute('aria-hidden', 'true'); stage.appendChild(cv);
  const nav = root.querySelector('.hn-nav'); nav.innerHTML = items.map((li, i) => `<button type="button" data-go="${i}">${li.dataset.short}</button>`).join('') + '<button type="button" class="hn-play" data-play>3 日間を再生</button>';
  const rnd = i => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
  const dayOf = i => i < 492 ? 0 : i < 1644 ? 1 : 2;
  const P = Array.from({ length: N }, (_, i) => ({ x: 0, y: 0, s: 5, a: 1, fx: 0, fy: 0, fs: 5, fa: 1, tx: 0, ty: 0, ts: 5, ta: 1, d: 0, c: dayOf(i), r: rnd(i) }));
  let W = 0, H = 0, D = 1, cur = 0, t0 = 0, span = 0, raf = 0, waves = [], order = P.slice(), spr = {}, me = null, play = 0, ready = false;
  const mix = (n, seed) => { const a = Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = Math.floor(rnd(i + seed) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  // 文字の形から、ちょうど n 人ぶんの立ち位置をえらぶ
  const shape = (text, font, n, x, y, w, h) => {
    const c = document.createElement('canvas'), k = c.getContext('2d', { willReadFrequently: true }); c.width = Math.ceil(w); c.height = Math.ceil(h); k.font = font.replace('#', 200); k.textBaseline = 'alphabetic';
    const m = k.measureText(text), tw = m.actualBoundingBoxLeft + m.actualBoundingBoxRight, th = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
    const sx0 = w / tw, sy0 = h / th, sx = Math.min(sx0, sy0 * 1.3), sy = Math.min(sy0, sx * 1.9);
    k.setTransform(sx, 0, 0, sy, (w - tw * sx) / 2 + m.actualBoundingBoxLeft * sx, (h - th * sy) / 2 + m.actualBoundingBoxAscent * sy); k.fillText(text, 0, 0);
    const px = k.getImageData(0, 0, c.width, c.height).data, on = (a, b) => px[(Math.floor(b) * c.width + Math.floor(a)) * 4 + 3] > 120; let ink = 0; for (let i = 3; i < px.length; i += 4) if (px[i] > 120) ink++;
    let q = Math.sqrt(ink / n / 1.32) * 1.04, pt = [];
    for (let t = 0; t < 60; t++, q *= .985) { pt = []; for (let b = q * .6, r = 0; b < c.height; b += q * 1.32, r++) for (let a = r % 2 ? q : q / 2; a < c.width; a += q) if (on(a, b)) pt.push([x + a, y + b]); if (pt.length >= n) break; }
    const out = []; for (let i = 0; i < n; i++) out.push(pt[Math.floor(i * pt.length / n)] || [x + w / 2, y + h / 2]); return { pt: out, q: q * .84 };
  };
  const NUM = "800 #px 'DM Sans', 'Arial Black', sans-serif", KAN = "800 #px 'Shippori Mincho', serif";
  // ならび方：全員の行き先（tx, ty, ts, ta）を決める
  const lay = k => {
    const mob = W < 700, pad = mob ? 14 : 60, top = 14, set = (i, p, s, a = 1) => { const o = P[i]; o.tx = p[0]; o.ty = p[1]; o.ts = s; o.ta = a; }; me = null;
    if (k === 0) { const f = shape('2,364', NUM, N, pad, top, W - pad * 2, H - 40); f.pt.sort((a, b) => a[0] - b[0]); let b = 0; DAY.forEach((n, d) => { const m = mix(n, d * 50 + 3); for (let i = 0; i < n; i++) set(FROM[d] + i, f.pt[b + m[i]], f.q); b += n; }); }
    else if (k < 4) { const d = k - 1, n = DAY[d], bh = mob ? 74 : 62, f = shape(['492', '1,152', '720'][d], NUM, n, pad, top, W - pad * 2, H - bh - 50), m = mix(n, 9); for (let i = 0; i < n; i++) set(FROM[d] + i, f.pt[m[i]], f.q);
      const rest = N - n, q = Math.sqrt((W - 20) * bh / rest), cols = Math.floor((W - 20) / q); let j = 0; for (let i = 0; i < N; i++) if (P[i].c !== d) { set(i, [10 + (j % cols + .5) * q, H - bh - 4 + Math.floor(j / cols) * q], q * .72, .3); j++; } }
    else if (k === 4) { const cols = mob ? 6 : 12, rows = 60 / cols, bw = (W - pad * 2) / cols, bh = (H - 44) / rows, q = Math.min(bw * .84 / 8, bh * .8 / 5), ox = (W - cols * Math.min(bw, q * 10.6)) / 2, cw = Math.min(bw, q * 10.6), m = mix(N, 1);
      for (let i = 0; i < N; i++) { const b = Math.floor(i / 40), s = i % 40; set(m[i] , [ox + (b % cols) * cw + (cw - q * 8) / 2 + (s % 8 + .5) * q, top + Math.floor(b / cols) * bh + (bh - q * 5) / 2 + (Math.floor(s / 8) + .7) * q], q * .74); } }
    else { const f = shape('麻経', KAN, N, pad, top, W - pad * 2, H - (mob ? 86 : 100)), m = mix(N, 7); for (let i = 0; i < N; i++) set(i, f.pt[m[i]], f.q); me = { x: W / 2, y: H - 24, s: mob ? 26 : 32 }; }
    order = P.slice().sort((a, b) => a.ty - b.ty);
  };
  // 人の絵（色ごとに 1 枚つくって、使いまわす）
  const sprite = (c, s) => { const z = Math.max(3, Math.round(s * D)), key = c + z; if (spr[key]) return spr[key]; const o = document.createElement('canvas'), k = o.getContext('2d'); o.width = Math.ceil(z * 1.3); o.height = Math.ceil(z * 1.75); const w = o.width, h = o.height, m = w / 2;
    if (z > 7) { k.fillStyle = 'rgba(60,40,20,.2)'; k.beginPath(); k.ellipse(m, h - z * .1, z * .48, z * .11, 0, 0, 7); k.fill(); }
    k.fillStyle = c; k.beginPath(); k.moveTo(m - z * .36, h - z * .1); k.lineTo(m - z * .36, h - z * .62); k.quadraticCurveTo(m - z * .34, h - z * .94, m, h - z * .94); k.quadraticCurveTo(m + z * .34, h - z * .94, m + z * .36, h - z * .62); k.lineTo(m + z * .36, h - z * .1); k.fill();
    k.fillStyle = z > 4 ? '#e9b98d' : c; k.beginPath(); k.arc(m, h - z * 1.16, z * .3, 0, 7); k.fill(); if (z > 5) { k.fillStyle = '#2a2433'; k.beginPath(); k.arc(m, h - z * 1.22, z * .31, Math.PI, 0); k.fill(); }
    return spr[key] = o; };
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const hop = (x, y, now, s) => { let v = 0; for (const w of waves) { const p = (now - w.t) * .62 - Math.hypot(x - w.x, y - w.y); if (p > 0 && p < 130) v = Math.max(v, Math.sin(p / 130 * Math.PI)); } return v * Math.max(9, s * 1.5); };
  const draw = now => {
    raf = 0; const e = now - t0, moving = e < span; waves = waves.filter(w => (now - w.t) * .62 < Math.hypot(W, H) + 140);
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height);
    for (const p of order) {
      const t = reduce ? 1 : Math.max(0, Math.min(1, (e - p.d) / 1500)), k = ease(t); p.x = p.fx + (p.tx - p.fx) * k; p.y = p.fy + (p.ty - p.fy) * k; p.s = p.fs + (p.ts - p.fs) * k; p.a = p.fa + (p.ta - p.fa) * k;
      const o = sprite(COL[p.c], moving ? Math.round(p.s * 2) / 2 : p.s), b = t > 0 && t < 1 ? Math.abs(Math.sin(e * .016 + p.r * 9)) * p.s * .35 : 0, y = p.y - b - (waves.length ? hop(p.x, p.y, now, p.s) : 0);
      if (g.globalAlpha !== p.a) g.globalAlpha = p.a; g.drawImage(o, Math.round(p.x * D - o.width / 2), Math.round((y + p.s * .5) * D - o.height));
    }
    g.globalAlpha = 1;
    if (me) { const k = reduce ? 1 : ease(Math.max(0, Math.min(1, (e - 900) / 1700))), x = -40 + (me.x + 40) * k, b = k > 0 && k < 1 ? Math.abs(Math.sin(e * .012)) * 9 : 0, o = sprite('#2a2433', me.s); g.drawImage(o, Math.round(x * D - o.width / 2), Math.round((me.y + me.s * .5 - b - hop(x, me.y, now, 14)) * D - o.height));
      if (k === 1) { g.font = `800 ${Math.round(17 * D)}px 'Shippori Mincho', serif`; g.fillStyle = '#2a2433'; g.textAlign = 'left'; g.fillText('あなた', (x + me.s * .8) * D, (me.y + 4) * D); } }
    if (moving || waves.length) wake();
  };
  const wake = () => { if (!raf) raf = requestAnimationFrame(draw); };
  const wave = (x, y) => { if (reduce) return; waves.push({ x, y, t: performance.now() }); if (waves.length > 4) waves.shift(); wake(); };
  const go = (k, first) => { cur = k; items.forEach((li, i) => { li.hidden = i !== k; }); nav.querySelectorAll('[data-go]').forEach((b, i) => b.setAttribute('aria-pressed', String(i === k))); if (!ready) return;
    P.forEach(p => { p.fx = p.x; p.fy = p.y; p.fs = p.s; p.fa = p.a; }); lay(k); P.forEach(p => { p.d = first ? p.r * 1500 : p.r * 700; }); span = reduce ? 0 : me ? 2700 : first ? 3050 : 2250; t0 = performance.now(); wake(); };
  const size = first => { const w = stage.clientWidth, h = stage.clientHeight; if (!w || (!first && w === W && h === H)) return; W = w; H = h; D = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(W * D); cv.height = Math.round(H * D); spr = {}; if (first) return; lay(cur); P.forEach(p => { p.fx = p.x = p.tx; p.fy = p.y = p.ty; p.fs = p.s = p.ts; p.fa = p.a = p.ta; }); span = 0; t0 = performance.now() - 9e3; wake(); };
  const stop = () => { clearTimeout(play); play = 0; nav.querySelector('[data-play]').textContent = '3 日間を再生'; };
  nav.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.go) { stop(); go(+b.dataset.go); return; } if (play) { stop(); return; } b.textContent = '止める'; const seq = [1, 2, 3, 0]; const next = () => { if (!seq.length) { stop(); return; } go(seq.shift()); play = setTimeout(next, 4600); }; next(); });
  stage.addEventListener('pointerdown', e => { const r = stage.getBoundingClientRect(); wave(e.clientX - r.left, e.clientY - r.top); });
  root.classList.add('is-js'); go(0);
  const fonts = document.fonts && document.fonts.load ? Promise.race([Promise.all([document.fonts.load("800 40px 'DM Sans'", '2,364'), document.fonts.load("800 40px 'Shippori Mincho'", '麻経')]), new Promise(r => setTimeout(r, 2500))]) : Promise.resolve();
  fonts.catch(() => 0).then(() => { size(true); ready = true; P.forEach((p, i) => { p.x = rnd(i + 7) < .5 ? -20 - p.r * 200 : W + 20 + p.r * 200; p.y = H * (.35 + rnd(i + 99) * .6); p.s = 6; }); go(cur, true); setTimeout(() => { if (cur === 0) wave(0, H / 2); }, 3300); addEventListener('resize', () => size()); });
})();
