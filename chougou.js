/* ================================================================
   chougou.js — 決まりの設計台（monogatari.html#dai）
   ・物語と同じ 200 人（monogatari.js の window.AZAKEI_200）に、自分で組み合わせた決まりを当てはめる
   ・60 席を 5 席ずつ 12 枚の札に分け、1 枚ごとに「来た順・くじ・値段」を決める。入れかえの回数と半額も選べる
   ・決める順：値段（前売り）→ のこりの人でくじ → それでも入れない人が当日の朝ならぶ。待った時間は、ならんだ人の分だけ数える
   ・3 つの依頼は、すべての組み合わせ（507 通り）を計算して、解けることを確かめた条件
   ================================================================ */
(function () {
  const box = document.querySelector('[data-chougou]'), D = window.AZAKEI_200;
  if (!box || !D) return;
  const { P, SEAT } = D, KEY = 'azakei_chougou', reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const poor = new Set(P.slice().sort((a, b) => a.money + a.u - b.money - b.u).slice(0, SEAT).map(p => p.i));
  const TY = { j: ['順', '来た順', '86,168,222'], k: ['籤', 'くじ', '88,190,146'], n: ['値', '値段', '232,112,88'] };

  /* ---- 計算 ---- */
  const calc = o => {
    const cnt = t => o.tiles.filter(x => x === t).length * 5 * o.k, inn = new Map();
    const bid = p => { const w = Math.round(p.want * 200) * 10; return o.half && p.money < 1000 ? Math.min(w * 2, p.money * 2) : Math.min(w, p.money); };
    let price = 0, wait = 0; const list = { j: [], k: [], n: [] };
    const take = (t, a) => { list[t] = a.slice(0, cnt(t)); list[t].forEach(p => inn.set(p.i, t)); };
    if (cnt('n')) { take('n', P.slice().sort((a, b) => bid(b) + b.u / 9 - bid(a) - a.u / 9)); price = bid(list.n[list.n.length - 1]); }
    take('k', P.filter(p => !inn.has(p.i)).sort((a, b) => b.lot - a.lot));
    const rest = P.filter(p => !inn.has(p.i));
    if (cnt('j')) { wait = rest.reduce((a, p) => a + p.min, 0) / 60; take('j', rest.sort((a, b) => b.min + b.u / 9 - a.min - a.u / 9)); }
    return { list, inn, price, wait, n: inn.size, g: P.filter(p => p.gold && inn.has(p.i)).length, m: P.filter(p => poor.has(p.i) && inn.has(p.i)).length, t: 60 / o.k, j: cnt('j') / o.k };
  };
  const all = t => Array(12).fill(t);
  const BASE = calc({ tiles: all('j'), k: 1, half: false });
  let base = BASE;   // 図の点線（ふだんは、ぜんぶ来た順。リンクでとどいた決まりがあれば、それ）
  const axes = r => [r.n / 200, r.g / 60, r.m / 60, 1 - r.wait / BASE.wait, r.t / 60];
  const AX = ['多くの人が入れる', 'いちばん見たい人に届く', '財布が小さくても入れる', '待たせない', 'ゆっくり見られる'];
  const AXS = ['人数', '見たい人', '財布', '待ち時間', '見る時間'];
  const GAP = ['外にのこる人が多いままです。席をふやせないなら、何を変えられるでしょう。', 'どうしても見たい人が、入れずに帰っています。見たい気もちは、どうしたら伝わる？', 'お金の少ない人が、入りにくい決まりになっています。', '朝早くからならぶ人の時間が、たくさん消えています。', '1 人が見られる時間が短く、足早に回ることになります。'];
  const REQ = [
    ['一', '展示をつくった班から', 'ゆっくり 60 分見てほしい。でも、財布の中身だけで決まるのもいやだ。', [['見る時間は 60 分', r => r.t === 60], ['いちばん見たい人が 30 人以上', r => r.g >= 30], ['財布の小さい 60 人から 15 人以上', r => r.m >= 15]]],
    ['二', '朝の門番から', '朝の行列はもうなくしたい。見たい人にも、財布の小さい人にも、ちゃんと届けて。', [['待つ人はなし', r => !r.wait], ['見る時間は 30 分以上', r => r.t >= 30], ['いちばん見たい人が 50 人以上', r => r.g >= 50], ['財布の小さい 60 人から 30 人以上', r => r.m >= 30]]],
    ['三', '早起きの部員から', '早く来た人も報われてほしい。でも、待つ時間は半分くらいにへらしたい。', [['来た順の席が 15 席以上', r => r.j >= 15], ['待った時間は、あわせて 80 時間まで', r => Math.round(r.wait) <= 80], ['見る時間は 30 分以上', r => r.t >= 30], ['いちばん見たい人が 48 人以上', r => r.g >= 48]]]
  ];
  D.calc = calc; D.REQ = REQ; D.poor = poor;   // dareka.js と点検でもつかう

  let o = { tiles: [...'jjjjkkkknnnn'], k: 1, half: false }, brush = 'k', name = '';
  let st = { done: [], saved: [] };
  try { const v = JSON.parse(localStorage.getItem(KEY) || '{}'); if (Array.isArray(v.done)) st.done = v.done.filter(n => n >= 0 && n < REQ.length); if (Array.isArray(v.saved)) st.saved = v.saved.filter(x => x && Array.isArray(x.tiles) && x.tiles.length === 12 && x.tiles.every(t => TY[t]) && [1, 2, 3].includes(x.k)).slice(0, 6); } catch (e) {}
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} };

  box.innerHTML = `<div class="cg">
    <p class="cg-got" role="status" hidden></p>
    <div class="cg-work"><div class="cg-view"><canvas aria-hidden="true"></canvas></div>
    <div class="cg-ctl">
      <div><p class="cg-l">1. 札をえらんで、席にはる<small>1 枚 5 席</small></p>
        <div class="cg-brush" role="group" aria-label="はる札">${Object.entries(TY).map(([t, x]) => `<button type="button" data-b="${t}" style="--c:${x[2]}"><b>${x[0]}</b>${x[1]}</button>`).join('')}</div>
        <div class="cg-tiles" role="group" aria-label="60 席の札">${o.tiles.map((_, i) => `<button type="button" data-t="${i}"></button>`).join('')}</div>
        <button type="button" class="cg-all" data-a="all"></button></div>
      <div><p class="cg-l">2. 何回に入れかえる？</p><div class="cg-seg" role="group" aria-label="入れかえの回数">${[1, 2, 3].map(k => `<button type="button" data-k="${k}">${k} 回<small>${60 / k} 分ずつ</small></button>`).join('')}</div></div>
      <label class="cg-half"><input type="checkbox" data-half /><span>財布が 1,000 円より少ない人は、入場料を半額に</span></label>
    </div></div>
    <div class="cg-res">
      <svg class="cg-radar" viewBox="-36 0 372 268" aria-hidden="true"></svg>
      <div><dl class="cg-nums"></dl><p class="cg-say" aria-live="polite"></p></div>
    </div>
    <div class="cg-reqs"></div>
    <div class="cg-save"><label for="cg-name">この決まりに、名前をつける</label><div><input id="cg-name" type="text" maxlength="14" autocomplete="off" placeholder="例：ゆずりあい方式" /><button type="button" data-a="save">のこす</button><button type="button" class="is-sub" data-a="img">画像にする</button><button type="button" class="is-sub" data-a="link">友だちにおくる</button></div><p class="cg-msg" role="status"></p><ul class="cg-list"></ul></div>
  </div>`;
  const $ = q => box.querySelector(q), $$ = q => [...box.querySelectorAll(q)];

  /* ---- 絵 ---- */
  const cv = $('canvas'), ctx = cv.getContext('2d'); let W = 0, H = 0, res = null, raf = 0, last = 0, on = false;
  const Q = P.map(p => ({ p }));
  const sprite = (c, glow) => { const e = document.createElement('canvas'); e.width = e.height = 48; const g = e.getContext('2d'), gr = g.createRadialGradient(24, 24, 0, 24, 24, 24); gr.addColorStop(0, `rgba(${c},${glow})`); gr.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr; g.fillRect(0, 0, 48, 48); g.fillStyle = `rgb(${c})`; g.beginPath(); g.arc(24, 24, 8, 0, 7); g.fill(); return e; };
  const SP = [sprite('206,222,246', .28), sprite('255,200,84', .6)];
  /* 部屋 s 回めの、札 i の四角 */
  const tileBox = (s, i) => { const gap = 30, top = 28, h = (H * .74 - top - gap * (o.k - 1)) / o.k, x = W * .04, w = W * .92; return { x: x + (i % 4) * w / 4, y: top + s * (h + gap) + Math.floor(i / 4) * h / 3, w: w / 4, h: h / 3 }; };
  const place = () => {
    const idx = { j: 0, k: 0, n: 0 };
    for (let s = 0; s < o.k; s++) o.tiles.forEach((t, i) => { const b = tileBox(s, i); for (let c = 0; c < 5; c++) { const p = res.list[t][idx[t]++]; if (p) { const q = Q[p.i]; q.tx = b.x + (c + .5) * b.w / 5; q.ty = b.y + b.h / 2; q.in = true; } } });
    const out = P.filter(p => !res.inn.has(p.i)), cols = 28, rows = Math.max(1, Math.ceil(out.length / cols));
    out.forEach((p, i) => { const q = Q[p.i]; q.in = false; q.tx = W * .04 + (i % cols + .5) * W * .92 / cols; q.ty = H * .83 + (Math.floor(i / cols) + .5) * H * .15 / Math.max(5, rows); });
  };
  const draw = (t, dt) => {
    ctx.clearRect(0, 0, W, H); const big = W > 560;
    ctx.font = `700 ${big ? 13 : 11.5}px "DM Sans","Hiragino Sans","Noto Sans JP",sans-serif`; ctx.textAlign = 'left';
    for (let s = 0; s < o.k; s++) {
      o.tiles.forEach((y, i) => { const b = tileBox(s, i); ctx.fillStyle = `rgba(${TY[y][2]},.24)`; ctx.strokeStyle = `rgba(${TY[y][2]},.8)`; ctx.lineWidth = 1; ctx.fillRect(b.x + 2, b.y + 2, b.w - 4, b.h - 4); ctx.strokeRect(b.x + 2, b.y + 2, b.w - 4, b.h - 4); });
      ctx.fillStyle = '#fff6e2'; ctx.fillText(o.k > 1 ? `教室　${s + 1} 回め（${60 / o.k} 分）` : '教室（60 分）', W * .04 + 2, tileBox(s, 0).y - 8);
    }
    ctx.fillStyle = '#fff6e2'; ctx.fillText(`外にのこった人　${200 - res.n} 人`, W * .04 + 2, H * .83 - 6);
    const R = Math.max(2.4, Math.min(5, W / 130)); let move = false;
    for (const q of Q) {
      if (q.x === undefined || reduce) { q.x = q.tx; q.y = q.ty; } else { const e = 1 - Math.exp(-dt * (3 + q.p.v * 4)); q.x += (q.tx - q.x) * e; q.y += (q.ty - q.y) * e; if (Math.abs(q.tx - q.x) + Math.abs(q.ty - q.y) > .3) move = true; }
      const z = R * (q.p.gold ? 7 : 5.6); ctx.globalAlpha = q.in ? 1 : q.p.gold ? .8 : .42; ctx.drawImage(SP[q.p.gold ? 1 : 0], q.x - z / 2, q.y - z / 2, z, z);
    }
    ctx.globalAlpha = 1; return move;
  };
  const loop = ms => { raf = 0; const dt = Math.min(.05, (ms - last) / 1000 || .016); last = ms; if (on && draw(ms / 1000, dt)) raf = requestAnimationFrame(loop); };
  const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };
  const size = () => { const b = cv.parentElement.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); if (!b.width) return; W = b.width; H = b.height; cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0); place(); kick(); };

  /* ---- レーダー ---- */
  const pt = (i, v) => { const a = -Math.PI / 2 + i * Math.PI * .4; return [150 + Math.cos(a) * 92 * v, 138 + Math.sin(a) * 92 * v]; };
  const poly = v => v.map((x, i) => pt(i, Math.max(.02, x)).map(n => n.toFixed(1)).join(',')).join(' ');
  const radar = v => { $('.cg-radar').innerHTML = [.25, .5, .75, 1].map(k => `<polygon class="cg-w" points="${poly(Array(5).fill(k))}"/>`).join('') + `<polygon class="cg-base" points="${poly(axes(base))}"/><polygon class="cg-me" points="${poly(v)}"/>` + AXS.map((t, i) => { const [x, y] = pt(i, 1.2); return `<text x="${x.toFixed(1)}" y="${(y + 4).toFixed(1)}" text-anchor="${i === 0 ? 'middle' : i < 3 ? (i === 1 ? 'start' : 'middle') : (i === 4 ? 'end' : 'middle')}">${t}</text>`; }).join(''); };

  const paint = () => {
    res = calc(o); place(); kick(); D.now = { o: { tiles: o.tiles.slice(), k: o.k, half: o.half }, res };
    $$('[data-b]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.b === brush)));
    $$('[data-t]').forEach((b, i) => { const x = TY[o.tiles[i]]; b.style.setProperty('--c', x[2]); b.textContent = x[0]; b.setAttribute('aria-label', `${i * 5 + 1}〜${i * 5 + 5} 番の席：${x[1]}`); });
    $('[data-a="all"]').textContent = `ぜんぶ「${TY[brush][1]}」にする`;
    $$('[data-k]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.k === o.k)));
    $('[data-half]').checked = o.half; const hasN = o.tiles.includes('n'); $('[data-half]').disabled = !hasN; $('.cg-half').classList.toggle('is-off', !hasN);
    const v = axes(res), hi = v.indexOf(Math.max(...v)), lo = v.indexOf(Math.min(...v)); radar(v);
    $('.cg-nums').innerHTML = [['入れた人', res.n, '人'], ['いちばん見たい 60 人から', res.g, '人'], ['財布の小さい 60 人から', res.m, '人'], ['待った時間', res.wait ? '約 ' + Math.round(res.wait) : 0, '時間'], ['見る時間', res.t, '分'], ['入場料', hasN ? res.price.toLocaleString('ja-JP') : 'なし', hasN ? '円' : '']].map(([a, b, c]) => `<div><dt>${a}</dt><dd><b>${b}</b>${c}</dd></div>`).join('');
    $('.cg-say').innerHTML = `<b>よさ</b>${AX[hi]}決まりです。<br><b class="is-gap">すき間</b>${GAP[lo]}`;
    let fresh = -1;
    $('.cg-reqs').innerHTML = `<p class="cg-l">3 つの依頼に、こたえよう<small>${''}</small></p><ol>${REQ.map((q, i) => { const ok = q[3].map(c => c[1](res)), win = ok.every(Boolean); if (win && !st.done.includes(i)) { st.done.push(i); fresh = i; keep(); } return `<li class="${win ? 'is-win' : ''}${st.done.includes(i) ? ' is-done' : ''}"><span class="cg-no">${st.done.includes(i) ? '達' : q[0]}</span><b>${q[1]}</b><p>「${q[2]}」</p><ul>${q[3].map((c, n) => `<li class="${ok[n] ? 'is-ok' : ''}">${c[0]}<span class="sr-only">${ok[n] ? '（できている）' : '（まだ）'}</span></li>`).join('')}</ul></li>`; }).join('')}</ol>`;
    $('.cg-reqs small').textContent = `${st.done.length} / ${REQ.length}`;
    if (fresh >= 0) { const e = $$('.cg-reqs ol > li')[fresh]; e.classList.add('is-new'); $('.cg-msg').textContent = `依頼${REQ[fresh][0]}に、こたえられました。${st.done.length === REQ.length ? '3 つともできました。同じ依頼でも、答えの決まりは 1 つではありません。' : ''}`; }
    $('.cg-list').innerHTML = st.saved.map((x, i) => `<li><button type="button" data-l="${i}"><span aria-hidden="true">${x.tiles.map(t => `<i style="--c:${TY[t][2]}"></i>`).join('')}</span>${esc(x.name)}</button><button type="button" class="cg-x" data-x="${i}" aria-label="${esc(x.name)}を消す">消す</button></li>`).join('');
    document.dispatchEvent(new Event('azakei-kimari'));
  };
  const nm = () => $('#cg-name').value.trim().slice(0, 14) || '名なしの決まり';
  const recipe = () => ['j', 'k', 'n'].map(t => [TY[t][1], o.tiles.filter(x => x === t).length * 5]).filter(x => x[1]).map(x => `${x[0]} ${x[1]} 席`).join('・');
  box.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset; $('.cg-msg').textContent = '';
    if (d.b) brush = d.b; else if (d.t) o.tiles[+d.t] = brush; else if (d.k) o.k = +d.k; else if (d.a === 'all') o.tiles = all(brush);
    else if (d.l) { const x = st.saved[+d.l]; o = { tiles: x.tiles.slice(), k: x.k, half: !!x.half }; $('#cg-name').value = x.name; }
    else if (d.x) { st.saved.splice(+d.x, 1); keep(); }
    else if (d.a === 'save') { const x = { name: nm(), tiles: o.tiles.slice(), k: o.k, half: o.half }; st.saved = [x, ...st.saved.filter(y => y.name !== x.name)].slice(0, 6); keep(); paint(); $('.cg-msg').textContent = `「${x.name}」を、この端末にのこしました。`; return; }
    else if (d.a === 'link') {
      const url = location.origin + location.pathname + `#dai-${o.tiles.join('')}-${o.k}${o.half ? 1 : 0}`, say = t => { $('.cg-msg').textContent = t; };
      if (navigator.share && matchMedia('(pointer: coarse)').matches) navigator.share({ text: 'こんな決まりをつくりました。あなたなら、どこを変える？', url }).catch(() => {});
      else if (navigator.clipboard) navigator.clipboard.writeText(url).then(() => say('リンクをコピーしました。ひらいた人の席に、この札がはられます（名前は入りません）。'), () => say(url)); else say(url);
      return;
    }
    else if (d.a === 'img') {
      const go = () => window.AZAKEI_SHARE_IMG({ kicker: '決まりの設計台', big: String(res.g), bigUnit: '人 / 60', title: nm(), subtitle: 'いちばん見たい人に届いた数', lines: [recipe() + (o.half && o.tiles.includes('n') ? '・半額あり' : '') + (o.k > 1 ? `・${o.k} 回入れかえ` : ''), `入れた人 ${res.n} 人　見る時間 ${res.t} 分`, res.wait ? `待った時間 約 ${Math.round(res.wait)} 時間` : '待った時間 なし'], cta: 'あなたなら、どう決める？', url: 'azakeiten.github.io', filename: 'azakei-kimari.png', text: `決まり「${nm()}」をつくりました。` });
      if (window.AZAKEI_SHARE_IMG) go(); else { const s = document.createElement('script'); s.src = 'shareimg.js'; s.onload = go; document.body.appendChild(s); } return;
    } else return;
    paint();
  });
  $('[data-half]').addEventListener('change', e => { o.half = e.target.checked; $('.cg-msg').textContent = ''; paint(); });
  /* リンクでとどいた決まり（#dai-札12文字-回数と半額）。形が合うものだけを読む */
  const recv = () => {
    const m = /^#dai-([jkn]{12})-([123])([01])$/.exec(location.hash); if (!m) return;
    o = { tiles: [...m[1]], k: +m[2], half: m[3] === '1' }; base = calc(o); $('.cg-msg').textContent = ''; paint();
    const g = $('.cg-got'); g.hidden = false; g.textContent = 'とどいた決まりを、席にはりました。図の点線が、とどいた決まりです。あなたなら、どこを変える？';
    document.getElementById('dai').scrollIntoView();
  };
  paint(); size(); recv(); addEventListener('resize', size); addEventListener('hashchange', recv);
  if ('IntersectionObserver' in window) new IntersectionObserver(e => { on = e[0].isIntersecting; if (on) kick(); }).observe(cv); else on = true;
})();
