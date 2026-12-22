/* ================================================================
   monogatari.js — 物語「200 人と、1 つの教室」（monogatari.html）
   ・下へ進むと、画面いっぱいの 200 の光の粒（1 粒＝1 人）が、場面ごとに並びかわる
   ・同じ 200 人に、4 つの決まり（来た順・くじ・値段・入れかえ）を当てはめる。数字はぜんぶ、ここで計算
   ・金色の粒＝いちばん見たい 60 人。1 人 1 人の「見たさ・来た時刻・財布のお金」は、決まった乱数でつくったたとえ
   ・文章は HTML（読み上げできる）。粒は飾りの canvas。動きを減らす設定では、すべらずに並びかわる
   ================================================================ */
(function () {
  const root = document.querySelector('[data-monogatari]');
  if (!root) return;
  const cv = root.querySelector('canvas'), ctx = cv.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const N = 200, SEAT = 60, KEY = 'azakei_monogatari';

  /* ---- 200 人（たとえ） ---- */
  let s = 2027; const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const P = [...Array(N)].map((_, i) => ({ i, want: rnd(), early: rnd(), money: 100 + Math.round(rnd() * 190) * 10, lot: rnd(), u: rnd(), v: rnd(), ph: rnd() * 6.28 }));
  const rank = f => P.slice().sort((a, b) => f(b) - f(a));
  rank(p => p.want).forEach((p, k) => { p.gold = k < SEAT; });
  P.forEach(p => { p.min = Math.round((p.early * .7 + p.want * .3) * 90); });      // 開く何分前に来たか
  P.forEach(p => { p.pay = Math.min(Math.round(p.want * 200) * 10, p.money); });     // 払ってもよい額（見たさと、財布の小さいほう）
  const RULE = {};
  const byMin = rank(p => p.min + p.u / 9), byLot = rank(p => p.lot), byPay = rank(p => p.pay + p.u / 9);
  RULE.jun = { nm: '来た順', group: [byMin.slice(0, SEAT)], wait: P.reduce((a, p) => a + p.min, 0) / 60, time: 60 };
  RULE.kuji = { nm: 'くじ', group: [byLot.slice(0, SEAT)], wait: 0, time: 60 };
  RULE.nedan = { nm: '値段', group: [byPay.slice(0, SEAT)], wait: 0, time: 60, price: byPay[SEAT - 1].pay };
  RULE.kae = { nm: '入れかえ', group: [0, 1, 2].map(g => byLot.slice(g * SEAT, (g + 1) * SEAT)), wait: 0, time: 20 };
  Object.values(RULE).forEach(r => {
    r.set = new Map(); r.group.forEach((g, gi) => g.forEach((p, k) => r.set.set(p.i, [gi, k])));
    r.inn = r.set.size; r.gold = P.filter(p => p.gold && r.set.has(p.i)).length;
    r.out = P.filter(p => !r.set.has(p.i));
  });
  root.querySelectorAll('[data-v]').forEach(e => {
    const [r, k] = e.dataset.v.split('.'), v = RULE[r][k];
    e.textContent = k === 'wait' ? (v ? '約 ' + Math.round(v) : '0') : k === 'goldout' ? SEAT - RULE[r].gold : v.toLocaleString('ja-JP');
  });

  /* ---- 画面と、並び方 ---- */
  let W = 0, H = 0, A = null, room = null, out = null, R = 4, glyph = [];
  const grid = (b, n, cols, k) => { const rows = Math.ceil(n / cols), c = k % cols, r = Math.floor(k / cols); return [b.x + (c + .5) * b.w / cols, b.y + (r + .5) * b.h / rows]; };
  const measure = () => {
    const b = cv.parentElement.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
    W = b.width; H = b.height; cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0);
    const wide = W > 860;
    A = wide ? { x: W * .46, y: H * .15, w: W * .46, h: H * .74 } : { x: W * .06, y: 88, w: W * .88, h: H * (H < 740 ? .42 : .5) - 98 };
    if (wide && A.w > 760) { A.x += (A.w - 760) / 2; A.w = 760; }
    room = { x: A.x + A.w * .1, y: A.y + (wide ? 26 : 18), w: A.w * .8, h: A.h * .4 };
    out = { x: A.x, y: A.y + A.h * .58, w: A.w, h: A.h * .42 };
    R = Math.max(2.6, Math.min(6, A.w / 110));
    makeGlyph();
  };
  /* 200 の点で「創」の字をかく：字の中の点から、なるべく離れた点を順にえらぶ */
  const makeGlyph = () => {
    const c = document.createElement('canvas'); c.width = c.height = 120; const g = c.getContext('2d');
    g.font = '400 112px "Hiragino Sans", "Yu Gothic", "Noto Sans JP", "Meiryo", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('創', 60, 64);
    const d = g.getImageData(0, 0, 120, 120).data, pts = [];
    for (let y = 0; y < 120; y += 2) for (let x = 0; x < 120; x += 2) if (d[(y * 120 + x) * 4 + 3] > 130) pts.push([x, y]);
    if (!pts.length) { glyph = []; return; }
    const best = pts.map(() => 1e9), pick = []; let cur = 0;
    for (let n = 0; n < N; n++) { pick.push(pts[cur]); let far = -1, fi = 0; for (let i = 0; i < pts.length; i++) { const dx = pts[i][0] - pts[cur][0], dy = pts[i][1] - pts[cur][1], q = dx * dx + dy * dy; if (q < best[i]) best[i] = q; if (best[i] > far) { far = best[i]; fi = i; } } cur = fi; }
    const z = Math.min(A.w, A.h), ox = A.x + (A.w - z) / 2, oy = A.y + (A.h - z) / 2;
    glyph = pick.map(([x, y]) => [ox + x / 120 * z, oy + y / 120 * z]);
  };
  const axis = () => ({ x: A.x + A.w * .08, y: A.y + 10, w: A.w * .88, h: A.h * .86 });
  const rooms3 = g => ({ x: A.x + A.w * .04, y: A.y + (W > 860 ? 24 : 16) + g * A.h * .29, w: A.w * .92, h: A.h * .215 });
  const settle = (key, p) => {
    const r = RULE[key], q = r.set.get(p.i);
    if (key === 'kae') return q ? grid(rooms3(q[0]), SEAT, 20, q[1]) : grid({ x: A.x + A.w * .04, y: A.y + A.h * .92, w: A.w * .92, h: A.h * .07 }, 20, 20, r.out.indexOf(p));
    return q ? grid(room, SEAT, 15, q[1]) : grid(out, N - SEAT, 20, r.out.indexOf(p));
  };
  const rankOf = new Map(byMin.map((p, k) => [p.i, k]));
  const FORM = {
    star: p => [p.u * W, p.v * H],
    crowd: p => grid(out, N, 25, p.i),
    line: p => { const k = rankOf.get(p.i), r = Math.floor(k / 20), c = k % 20; return grid({ x: A.x, y: A.y + A.h * .5, w: A.w, h: A.h * .5 }, N, 20, r * 20 + (r % 2 ? 19 - c : c)); },
    swirl: (p, t) => { const a = p.ph + t * (.5 + p.v * .5), q = (.16 + p.u * .84) * Math.min(A.w, A.h) * .46; return [A.x + A.w / 2 + Math.cos(a) * q, A.y + A.h / 2 + Math.sin(a) * q]; },
    map: p => { const b = axis(); return [b.x + (p.money - 100) / 1900 * b.w, b.y + (1 - p.want) * b.h]; },
    ring: (p, t) => { const a = p.i / N * 6.283 + t * .06, z = Math.min(A.w, A.h) * (p.gold ? .47 : .4 + p.v * .03); return [A.x + A.w / 2 + Math.cos(a) * z, A.y + A.h / 2 + Math.sin(a) * z]; },
    glyph: p => glyph[p.i] || FORM.star(p)
  };
  /* 場面：[はじめの並び, あとの並び]、空の色 */
  const SCENE = {
    title: ['star', 'star', [6, 9, 26], [24, 26, 62]], asa: ['crowd', 'crowd', [22, 24, 64], [122, 62, 70]], kin: ['crowd', 'crowd', [26, 40, 88], [128, 84, 78]],
    jun: ['line', '@jun', [18, 52, 96], [40, 92, 128]], kuji: ['swirl', '@kuji', [16, 58, 98], [30, 104, 118]], nedan: ['map', '@nedan', [28, 46, 88], [120, 82, 52]],
    kae: ['swirl', '@kae', [48, 30, 74], [150, 70, 48]], hikaku: ['ring', 'ring', [26, 18, 56], [92, 40, 66]], erabu: ['ring', 'ring', [14, 14, 44], [52, 34, 78]], owari: ['glyph', 'glyph', [5, 8, 24], [30, 28, 70]]
  };
  let choice = null; try { choice = localStorage.getItem(KEY); } catch (e) {}
  if (!RULE[choice]) choice = null;

  /* ---- どの場面か ---- */
  const arts = [...root.querySelectorAll('[data-s]')], links = [...root.querySelectorAll('.mg-nav a')];
  let cur = '', form = 'star', sky = [...SCENE.title[2], ...SCENE.title[3]];
  const where = () => {
    let a = arts[0]; const line = H * .62;
    for (const e of arts) if (e.getBoundingClientRect().top < line) a = e;
    const r = a.getBoundingClientRect(), pr = (line - r.top) / r.height, k = a.dataset.s, sc = SCENE[k];
    if (k !== cur) { cur = k; arts.forEach(e => e.classList.toggle('is-now', e === a)); links.forEach(l => { const on = l.hash === '#' + a.id; l.classList.toggle('is-on', on); if (on) l.setAttribute('aria-current', 'step'); else l.removeAttribute('aria-current'); }); }
    let f = pr < .42 ? sc[0] : sc[1];
    if (k === 'erabu' && choice) f = '@' + choice;
    a.classList.toggle('is-late', pr >= .42);
    form = f; return sc;
  };

  /* ---- 粒の絵（先につくって使い回す） ---- */
  const sprite = (c, glow) => { const z = 48, e = document.createElement('canvas'); e.width = e.height = z; const g = e.getContext('2d'), h = z / 2, gr = g.createRadialGradient(h, h, 0, h, h, h); gr.addColorStop(0, `rgba(${c},${glow})`); gr.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr; g.fillRect(0, 0, z, z); g.fillStyle = `rgb(${c})`; g.beginPath(); g.arc(h, h, z * .17, 0, 7); g.fill(); return e; };
  const SP = { n: sprite('206,222,246', .28), g: sprite('255,200,84', .6) };
  const font = px => `700 ${px}px "DM Sans", "Hiragino Sans", "Noto Sans JP", sans-serif`;
  const label = (t, x, y, al) => { ctx.font = font(W > 860 ? 13 : 11.5); ctx.textAlign = al || 'left'; ctx.fillStyle = 'rgba(255,246,226,.92)'; ctx.fillText(t, x, y); };
  const box = (b, t, a) => { const m = R * 1.6; ctx.globalAlpha = a; ctx.fillStyle = 'rgba(255,232,176,.1)'; ctx.strokeStyle = 'rgba(255,220,150,.85)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.rect(b.x - m, b.y - m, b.w + m * 2, b.h + m * 2); ctx.fill(); ctx.stroke(); label(t, b.x - m, b.y - m - 6); ctx.globalAlpha = 1; };
  const fade = { room: 0, three: 0, map: 0 };
  const draw = (t, dt) => {
    const sc = where(), k = reduce ? 1 : 1 - Math.exp(-dt * 2.2);
    [...sc[2], ...sc[3]].forEach((v, i) => { sky[i] += (v - sky[i]) * k; });
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, `rgb(${sky.slice(0, 3).map(Math.round)})`); g.addColorStop(1, `rgb(${sky.slice(3).map(Math.round)})`);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const want = { room: /^(crowd|line|@jun|@kuji|@nedan)$/.test(form) ? 1 : 0, three: form === '@kae' ? 1 : 0, map: form === 'map' ? 1 : 0 };
    for (const f in fade) fade[f] += (want[f] - fade[f]) * (reduce ? 1 : 1 - Math.exp(-dt * 5));
    if (fade.room > .02) box(room, '教室　席は 60', fade.room);
    if (fade.three > .02) for (let i = 0; i < 3; i++) box(rooms3(i), `${i + 1} 回め　20 分`, fade.three);
    if (fade.map > .02) {
      const b = axis(), pr = RULE.nedan.price, x = b.x + (pr - 100) / 1900 * b.w, y = b.y + (1 - pr / 2000) * b.h;
      ctx.globalAlpha = fade.map; ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(b.x - 8, b.y); ctx.lineTo(b.x - 8, b.y + b.h + 8); ctx.lineTo(b.x + b.w, b.y + b.h + 8); ctx.stroke();
      ctx.fillStyle = 'rgba(255,214,130,.14)'; ctx.fillRect(x, b.y - 8, b.x + b.w - x + 8, y - b.y + 8);
      ctx.setLineDash([5, 5]); ctx.strokeStyle = '#ffd98c'; ctx.strokeRect(x, b.y - 8, b.x + b.w - x + 8, y - b.y + 8); ctx.setLineDash([]);
      label('↑ 見たい気もち', b.x - 8, b.y - 14); label('財布のお金 →', b.x + b.w, b.y + b.h + 26, 'right'); ctx.globalAlpha = 1;
    }
    const f = form[0] === '@' ? p => settle(form.slice(1), p) : FORM[form], gold = cur !== 'title' && cur !== 'asa', set = form[0] === '@' ? RULE[form.slice(1)].set : null;
    for (const p of P) {
      const [tx, ty] = f(p, reduce ? 0 : t);
      if (p.x === undefined || reduce) { p.x = tx; p.y = ty; } else { const e = 1 - Math.exp(-dt * (2.4 + p.v * 2.6)); p.x += (tx - p.x) * e; p.y += (ty - p.y) * e; }
      const star = form === 'star', wob = reduce ? 0 : Math.sin(t * 1.6 + p.ph) * (star ? 5 : 1.1), G = (gold && p.gold);
      const z = R * (G ? 7 : 5.6) * (star ? .5 + p.lot * .7 : 1);
      ctx.globalAlpha = star ? .45 + .5 * Math.abs(Math.sin(t * .7 + p.ph)) : set && !set.has(p.i) ? (G ? .8 : .42) : 1;
      ctx.drawImage(G || (star && p.lot > .8) || form === 'glyph' ? SP.g : SP.n, p.x - z / 2, p.y + wob - z / 2, z, z);
    }
    ctx.globalAlpha = 1;
  };

  /* ---- 動かす（見えているときだけ） ---- */
  let last = 0, on = false, raf = 0;
  const loop = ms => { raf = 0; if (!on) return; const t = ms / 1000; draw(t, Math.min(.05, t - last || .016)); last = t; if (!reduce) raf = requestAnimationFrame(loop); };
  const kick = () => { if (on && !raf) raf = requestAnimationFrame(loop); };
  if ('IntersectionObserver' in window) new IntersectionObserver(e => { on = e[0].isIntersecting; kick(); }).observe(root); else on = true;
  addEventListener('resize', () => { measure(); kick(); });
  if (reduce) addEventListener('scroll', kick, { passive: true });
  measure(); kick();

  /* ---- くらべる表 ---- */
  const tb = root.querySelector('[data-k="table"]');
  if (tb) tb.innerHTML = Object.values(RULE).map(r => `<tr><th scope="row">${r.nm}</th><td>${r.inn} 人</td><td><span class="mg-m" style="--w:${Math.round(r.gold / SEAT * 100)}%">${r.gold} 人</span></td><td>${r.wait ? `約 ${Math.round(r.wait)} 時間` : '0'}</td><td>${r.time} 分</td></tr>`).join('');

  /* ---- あなたの決まり ---- */
  const T = {
    jun: ['早く来た人が報われる', 'わかりやすく、だれでも確かめられる決まりです。', '朝早く来られない人は、どんなに見たくても入れません。待つ時間は、だれのものにもならずに消えます。', 'sim.html#gyoretsu', '行列のさばき方をためす'],
    kuji: ['全員に、同じチャンスがある', '来た時刻も、財布の中身も関係ありません。', '見たい気もちの強さは、結果に入りません。友だちどうしで、当たりとはずれに分かれることもあります。', 'sim.html#touban', 'くじと、ほかの分け方をくらべる'],
    nedan: ['強く望む人の手にわたりやすい', '待つ時間がなくなり、集まったお金を次の展示に使えます。', '「見たい」が、財布の中身で切られます。見たいのに払えない人が、外にのこります。', 'sim.html#kobai', 'パンの売り方で、値段をためす'],
    kae: ['ひとりでも多く入れる', '席をふやさずに、入れる人が 3 倍になりました。', '1 人が見られる時間は 3 分の 1。ゆっくり見たい人には、もの足りません。入れかえの係もいります。', 'sim.html#koubou', '工房で、決まりを組み合わせる']
  };
  const res = root.querySelector('[data-k="res"]'), bs = [...root.querySelectorAll('[data-pick]')];
  const show = () => {
    bs.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.pick === choice)));
    if (!choice) return; const r = RULE[choice], x = T[choice];
    res.innerHTML = `<p class="mg-res-h">あなたが大切にしたのは<b>「${x[0]}」</b></p><p>${x[1]}入れたのは ${r.inn} 人、そのうち、いちばん見たい人は ${r.gold} 人です。</p><p class="mg-gap"><b>すき間</b>${x[2]}</p><p><a class="mg-link" href="${x[3]}">${x[4]}</a></p>`;
  };
  bs.forEach(b => b.addEventListener('click', () => { choice = b.dataset.pick; try { localStorage.setItem(KEY, choice); } catch (e) {} show(); kick(); }));
  show();
  window.AZAKEI_200 = { P, SEAT };   // 決まりの設計台（chougou.js）でも、同じ 200 人をつかう
  root.classList.add('is-ready');
})();
