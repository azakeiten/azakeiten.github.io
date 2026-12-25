/* ================================================================
   hakoniwa.js — 経済ラボのはじまり：決まりを 1 つ、変えてみる（sim.html・[data-hakoniwa]）
   ・小さな町の箱庭。40 人が、24 このパンを買いに来る。値段・1 人 1 こ・時間を 2 回に、の 3 つの決まりを変えられる
   ・人の動きは、下の plan() の計算どおり（たとえのモデル）。くじは使わないので、同じ決まりなら、いつも同じ結果になる
       1 人ずつ「ここまでなら払う」金額（60〜294 円）がちがう。4 人に 1 人は、決まりがなければ 3 こ買う
   ・1 日が終わったら、描くのを止める。見た目は hakoniwa.css。このファイルがなくても、説明と実験への入口は読める
   ================================================================ */
(function () {
  const root = document.querySelector('[data-hakoniwa]'); if (!root) return;
  const $ = s => root.querySelector(s), stage = $('.hkn-stage'), reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const N = 40, STOCK = 24, INK = '#2a2433', CL = ['#3f6fa0', '#d4553a', '#2f7f6b', '#e0a63c', '#7d6bb0', '#c9698c'];
  const rule = { price: 100, one: false, two: false };
  // 1 人ひとり：払える金額（w）と、まとめ買いをするか（g）。来る順番は番号の順
  const P = Array.from({ length: N }, (_, i) => ({ i, w: 60 + (i * 17 % N) * 6, g: i % 4 === 1, x: 0, y: 0, c: CL[i * 7 % 6], h: i % 5 }));

  const plan = r => {
    const want = P.filter(p => p.w >= r.price), half = r.two ? Math.ceil(want.length / 2) : want.length, out = { get: 0, miss: 0, no: N - want.length, left: STOCK, sold: 0, line: half, bulk: 0, who: {} };
    let stock = r.two ? STOCK / 2 : STOCK, t0 = .8, end = 0;
    want.forEach((p, k) => { const s = k < half ? 0 : 1, i = s ? k - half : k; if (s && i === 0) { stock += STOCK / 2; t0 = out.next = end + 1.6; }
      const at = t0 + 2.4 + i * .17, q = Math.min(p.g && !r.one ? 3 : 1, stock); stock -= q; if (q) { out.get++; out.sold += q; out.bulk += q - 1; } else out.miss++; out.who[p.i] = { s, i, at, q, in: t0 }; end = at; });
    out.left = STOCK - out.sold; out.end = end + 3.4; return out;
  };

  /* ---- 箱庭を描く ---- */
  const cv = document.createElement('canvas'), g = cv.getContext('2d'); cv.setAttribute('role', 'img'); stage.appendChild(cv);
  let W = 0, H = 0, D = 1, u = 30, ox = 0, oy = 0, R = plan(rule), t = 0, last = 0, raf = 0, day = 1;
  const X = (x, y) => ox + (x - y) * u, Y = (x, y, z = 0) => oy + (x + y) * u * .5 - z * u;
  const poly = (c, ...a) => { g.fillStyle = c; g.beginPath(); a.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](X(p[0], p[1]), Y(p[0], p[1], p[2] || 0))); g.closePath(); g.fill(); };
  const block = (x, y, w, d, z, h, a, b, c) => { poly(b, [x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h]); poly(c, [x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h]); poly(a, [x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]); };
  const house = (x, y, r1, r2) => { block(x, y, 1.7, 1.5, 0, 1.25, '#fff', '#fdf3de', '#e6d3b1'); poly('#6fa8bf', [x + .3, y + 1.5, .45], [x + .8, y + 1.5, .45], [x + .8, y + 1.5, .95], [x + .3, y + 1.5, .95]); poly('#8a5a34', [x + 1.05, y + 1.5, 0], [x + 1.45, y + 1.5, 0], [x + 1.45, y + 1.5, .85], [x + 1.05, y + 1.5, .85]);
    poly(r2, [x + 1.85, y - .15, 1.2], [x + 1.85, y + 1.65, 1.2], [x + 1.85, y + .75, 2.15]); poly(r1, [x - .15, y + 1.65, 1.2], [x + 1.85, y + 1.65, 1.2], [x + 1.85, y + .75, 2.15], [x - .15, y + .75, 2.15]); };
  const tree = (x, y, k = 1) => { const a = X(x, y), b = Y(x, y); g.fillStyle = 'rgba(30,50,30,.2)'; g.beginPath(); g.ellipse(a, b, u * .42 * k, u * .2 * k, 0, 0, 7); g.fill(); g.fillStyle = '#8a5a34'; g.fillRect(a - u * .07, b - u * .55 * k, u * .14, u * .55 * k); g.fillStyle = '#3f8a5c'; g.beginPath(); g.arc(a, b - u * .95 * k, u * .5 * k, 0, 7); g.fill(); g.fillStyle = '#5aa873'; g.beginPath(); g.arc(a - u * .12, b - u * 1.08 * k, u * .32 * k, 0, 7); g.fill(); };
  const bread = (a, b, k) => { g.fillStyle = '#c47a2c'; g.beginPath(); g.ellipse(a, b, u * .2 * k, u * .13 * k, 0, 0, 7); g.fill(); g.fillStyle = '#f0b35e'; g.beginPath(); g.ellipse(a, b - u * .03, u * .17 * k, u * .09 * k, 0, 0, 7); g.fill(); };
  const stall = left => { block(10.1, .9, 2.1, 1.5, 0, .75, '#d9a566', '#b5432f', '#8c2f20'); for (let i = 0; i < left; i++) bread(X(10.35 + (i % 6) * .32, 1.2 + Math.floor(i / 6) * .32), Y(10.35 + (i % 6) * .32, 1.2 + Math.floor(i / 6) * .32, .82), .85);
    g.strokeStyle = '#7a4a2c'; g.lineWidth = u * .1; [[10, 2.5], [12.3, 2.5], [12.3, .8]].forEach(p => { g.beginPath(); g.moveTo(X(...p), Y(...p)); g.lineTo(X(...p), Y(p[0], p[1], 2)); g.stroke(); });
    for (let i = 0; i < 6; i++) { const a = 9.9 + i * .42; poly(i % 2 ? '#fffaf0' : '#d4453a', [a, .6, 2.45], [a + .42, .6, 2.45], [a + .42, 2.7, 1.95], [a, 2.7, 1.95]); }
    const a = X(12.75, 2.9), b = Y(12.75, 2.9, 1.1); g.fillStyle = INK; g.fillRect(a - u * .05, b, u * .1, u * 1.1); g.fillStyle = '#fff4d2'; g.beginPath(); g.roundRect(a - u * .85, b - u * .5, u * 1.7, u * .85, u * .12); g.fill(); g.fillStyle = '#b5331d'; g.font = `800 ${u * .56}px 'DM Sans', sans-serif`; g.textAlign = 'center'; g.fillText(rule.price + '円', a, b + u * .12); };
  const person = p => { const a = X(p.x, p.y), b = Y(p.x, p.y) - (p.mv ? Math.abs(Math.sin(t * 11 + p.i)) * u * .1 : 0), k = u * .92; g.fillStyle = 'rgba(30,40,30,.22)'; g.beginPath(); g.ellipse(a, Y(p.x, p.y), k * .24, k * .11, 0, 0, 7); g.fill();
    g.fillStyle = p.c; g.beginPath(); g.moveTo(a - k * .2, b); g.lineTo(a - k * .2, b - k * .4); g.quadraticCurveTo(a - k * .2, b - k * .62, a, b - k * .62); g.quadraticCurveTo(a + k * .2, b - k * .62, a + k * .2, b - k * .4); g.lineTo(a + k * .2, b); g.fill(); g.fillStyle = '#f3cda8'; g.beginPath(); g.arc(a, b - k * .78, k * .2, 0, 7); g.fill(); g.fillStyle = INK; g.beginPath(); g.arc(a, b - k * .82, k * .205, Math.PI, 0); g.fill();
    if (p.st === 'get') for (let i = 0; i < p.q; i++) bread(a + k * .02 + (i - (p.q - 1) / 2) * k * .24, b - k * 1.16, .82);
    else if (p.st === 'miss' || p.st === 'no') { const m = p.st === 'miss'; g.fillStyle = m ? '#b5331d' : '#fffaf0'; g.beginPath(); g.arc(a, b - k * 1.22, k * .2, 0, 7); g.fill(); g.strokeStyle = m ? '#fff' : INK; g.lineWidth = k * .065; g.beginPath(); const y = b - k * 1.22, s = k * .085; if (m) { g.moveTo(a - s, y - s); g.lineTo(a + s, y + s); g.moveTo(a + s, y - s); g.lineTo(a - s, y + s); } else { g.moveTo(a - s * 1.2, y); g.lineTo(a + s * 1.2, y); } g.stroke(); } };
  // その時刻に、だれがどこへ向かっているか
  const slot = i => { const c = Math.floor(i / 11), r = i % 11; return [9.5 - c * .85, 3.5 + (c % 2 ? 10 - r : r) * .62]; };
  const HOME = [[3, 2.2], [3, 5], [3, 7.8], [5.8, 2.4], [8.4, 2.4]];
  const grid = (n, x, y, c, s) => [x + n % c * s, y + Math.floor(n / c) * s];
  const aim = p => { const w = R.who[p.i]; p.st = '';
    if (!w) { if (t > .6) p.st = 'no'; return t > .4 ? grid(p.n, 3.7, 3.3, 8, .56) : HOME[p.h]; }
    if (t < w.in + w.i * .035) return HOME[p.h]; if (t < w.at) { let f = 0; for (const k in R.who) { const o = R.who[k]; if (o.s === w.s && o.i < w.i && o.at <= t) f++; } return slot(w.i - f); }
    p.st = w.q ? 'get' : 'miss'; p.q = w.q; return w.q ? grid(p.n, 1.2, 9.6, 12, .62) : grid(p.n, 3.7, 6.4, 6, .62); };
  const number = () => { let a = 0, b = 0, c = 0; P.forEach(p => { const w = R.who[p.i]; p.n = !w ? a++ : w.q ? b++ : c++; }); };
  const NUM = { get: $('[data-n="get"]'), miss: $('[data-n="miss"]'), no: $('[data-n="no"]'), left: $('[data-n="left"]'), line: $('[data-n="line"]') };
  const count = () => { let get = 0, miss = 0, sold = 0, ln = 0; for (const k in R.who) { const w = R.who[k]; if (w.at <= t) { if (w.q) { get++; sold += w.q; } else miss++; } } ln = t > .8 ? R.line : 0; const v = { get, miss, no: t > .6 ? R.no : 0, left: STOCK - sold, line: ln }; for (const k in v) NUM[k].textContent = v[k]; return v.left; };
  const draw = left => {
    g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, H);
    block(-.4, -.4, 14, 12.4, -.9, .9, '#93cb8c', '#a8703c', '#8a5a30'); poly('#efdcae', [8, 2.9], [13.6, 2.9], [13.6, 3.6], [10.3, 3.6], [10.3, 11], [6.2, 11], [6.2, 3.1], [8, 3.1]); poly('#7dbb7c', [.6, 9.1], [9.2, 9.1], [9.2, 11.7], [.6, 11.7]);
    const o = [[1.4, () => house(.5, .6, '#d4553a', '#a83c26')], [4.2, () => house(.5, 3.6, '#3f6fa0', '#2c5177')], [7, () => house(.5, 6.5, '#e0a63c', '#b07c20')], [4.4, () => house(4.1, .2, '#7d6bb0', '#5a4a8c')], [7, () => house(7, .2, '#2f7f6b', '#205a4b')], [2.9, () => tree(2.9, .3)], [6.5, () => tree(6.3, .5, .9)], [12.6, () => stall(left)], [20, () => tree(12.4, 8, 1.15)], [23, () => tree(12.6, 10.4)], [18, () => tree(12.5, 5.8, .85)], [11.5, () => tree(.3, 11.2, .9)]];
    P.forEach(p => o.push([p.x + p.y, () => person(p)])); o.sort((a, b) => a[0] - b[0]).forEach(k => k[1]());
  };
  const step = now => { raf = 0; const dt = Math.min(.12, (now - last) / 1000 || .016); last = now; t += dt; P.forEach(p => { const a = aim(p), dx = a[0] - p.x, dy = a[1] - p.y, d = Math.hypot(dx, dy), m = Math.min(d, 7.5 * dt); p.mv = d > .06; if (d > .001) { p.x += dx / d * m; p.y += dy / d * m; } }); draw(count()); if (t < R.end) raf = requestAnimationFrame(step); else finish(); };
  const finish = () => { t = R.end + 9; draw(count()); say(); };
  const say = () => { const r = R, a = [];
    if (r.miss) a.push(`${r.miss} 人が、売り切れで買えませんでした。${r.bulk ? `先に来た人のまとめ買いで、${r.bulk} こ多く出たことも理由です。` : 'ほしい人のほうが、パンより多いからです。'}`);
    if (r.left) a.push(`パンが ${r.left} こ、売れのこりました。`); if (r.no >= 12) a.push(`${r.no} 人は、値段を見てあきらめました。`);
    if (!r.miss && !r.left) a.unshift('ほしい人とパンの数が、ぴったり合いました。');
    a.push(rule.two ? '2 回に分けたので、行列は半分ほどです。' : r.line > 20 ? `いちばん長いときの行列は、${r.line} 人です。` : ''); $('.hkn-say').textContent = a.filter(Boolean).slice(0, 3).join(''); cv.setAttribute('aria-label', `町の箱庭。買えた ${r.get} 人、売り切れで買えなかった ${r.miss} 人、値段であきらめた ${r.no} 人、売れのこり ${r.left} こ`); };
  const start = () => { R = plan(rule); number(); $('.hkn-say').textContent = 'パン屋さんが、開きました。'; $('[data-price]').textContent = rule.price + ' 円'; if (reduce) { t = R.end; P.forEach(p => { const a = aim(p); p.x = a[0]; p.y = a[1]; p.mv = false; }); finish(); return; } t = 0; last = performance.now(); if (!raf) raf = requestAnimationFrame(step); };
  const size = () => { const w = stage.clientWidth, h = stage.clientHeight; if (!w || (w === W && h === H)) return; W = w; H = h; D = Math.min(2, devicePixelRatio || 1); cv.width = W * D; cv.height = H * D; u = Math.min(W / 27, H / 16.6); ox = W / 2 - u * .75; oy = u * 2.35 + (H - u * 16.6) / 2; if (!raf) draw(count()); };
  let wait = 0; $('input').addEventListener('input', e => { rule.price = +e.target.value; $('[data-price]').textContent = rule.price + ' 円'; clearTimeout(wait); wait = setTimeout(start, 260); });
  root.addEventListener('click', e => { const b = e.target.closest('[data-rule]'); if (b) { const k = b.dataset.rule; rule[k] = !rule[k]; b.setAttribute('aria-pressed', String(rule[k])); start(); } else if (e.target.closest('[data-again]')) start(); });
  root.classList.add('is-js'); P.forEach(p => { p.x = HOME[p.h][0]; p.y = HOME[p.h][1]; }); number(); size(); addEventListener('resize', size); setTimeout(start, reduce ? 0 : 1200);
})();
