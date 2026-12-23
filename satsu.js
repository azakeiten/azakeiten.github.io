/* ================================================================
   satsu.js — 絵巻「1 枚のお札の、長い一日」（satsu.html）
   ・下へ進むと、お札マンが 6 軒の店をめぐり、空が朝から夜へかわる。店の絵はすべて、ここで描いている
   ・1 枚の 1,000 円札が 6 回つかわれる、というたとえ。売上 ＝ 1,000 円 × つかわれた回数
   ・下の「7 日間の町」は、お札 4 枚・12 軒・1 日 3 回（朝昼夜）の計算。同じ乱数で、しかけだけを変えてくらべる
   ================================================================ */
(function () {
  const root = document.querySelector('[data-satsu]'); if (!root) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, stage = root.querySelector('.em-stage'), steps = [...root.querySelectorAll('.mg-s')];
  let s0 = 77; const rnd = () => { s0 = (s0 * 16807) % 2147483647; return s0 / 2147483647; };
  const GAP = 560, R = (x, y, w, h, f, o = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${o}/>`, C = (x, y, r, f, o = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${o}/>`;
  const many = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');

  /* ---- 店の絵（足もとが y=0、幅 400） ---- */
  const SHOP = [
    ['パン', 'パン屋', '#f0d9ae', '#c8743a', '#8a4b22', many(7, i => `<ellipse cx="${52 + i * 23}" cy="-74" rx="13" ry="8" fill="${i % 2 ? '#c9803c' : '#dd9c4e'}"/><path d="M${45 + i * 23} -77 l14 6" stroke="#8a4b22" stroke-width="1.6"/>`), `<path d="M300 -330 v-58 h30 v58" fill="#8a4b22"/><g class="em-smoke">${C(315, -404, 11, '#fff')}${C(328, -426, 15, '#fff')}${C(318, -452, 19, '#fff')}</g>`],
    ['花', '花屋', '#dfe9d2', '#5b8f62', '#35593c', many(8, i => `<path d="M${46 + i * 21} -62 v-22" stroke="#3c7a48" stroke-width="3"/>${C(46 + i * 21, -88 - (i % 3) * 6, 8, ['#e2574c', '#f2b63c', '#e889a8', '#f7f2e4'][i % 4])}${C(46 + i * 21, -88 - (i % 3) * 6, 3, '#7a5410')}`) + many(4, i => `<path d="M${38 + i * 44} -64 h34 l-5 24 h-24z" fill="#b8683f"/>`), `<path d="M20 -262 q40 34 80 6 q40 30 90 4 q50 30 100 2 q40 26 90 0" fill="none" stroke="#3c7a48" stroke-width="9" stroke-linecap="round"/>${many(9, i => C(34 + i * 42, -250 + (i % 2) * 8, 7, ['#e889a8', '#f7f2e4', '#f2b63c'][i % 3]))}`],
    ['菜', '八百屋', '#ead7b7', '#3f7d4f', '#6d4a22', many(3, i => R(36 + i * 60, -76, 54, 34, '#a8763f') + many(4, j => C(45 + i * 60 + j * 12, -80 - (j % 2) * 5, 9, ['#d8432f', '#ef9a2d', '#6fa446'][i]))), `${many(4, i => `<path d="M${60 + i * 26} -196 q-6 18 0 30 q8 -12 0 -30" fill="#e9e2cf"/>`)}`],
    ['食', '食堂', '#f3ead9', '#b5432f', '#5a3420', R(38, -72, 172, 8, '#8a5a30') + many(3, i => `<path d="M${52 + i * 54} -90 h38 q-3 18 -19 18 t-19 -18" fill="${['#2b4f8a', '#b5432f', '#2f6b52'][i]}"/><path class="em-smoke" d="M${64 + i * 54} -98 q6 -9 0 -18 M${76 + i * 54} -98 q6 -9 0 -18" stroke="#fff" stroke-width="3" fill="none"/>`), `${C(368, -208, 21, '#c8382a')}<rect x="358" y="-232" width="20" height="6" fill="#2a1a12"/><rect x="358" y="-190" width="20" height="6" fill="#2a1a12"/>`],
    ['本', '本屋', '#d9dde6', '#33517d', '#3a3f55', many(15, i => R(40 + i * 11.4, -42 - 34 - (i * 7) % 15, 9.6, 34 + (i * 7) % 15, ['#b5432f', '#e0b04a', '#2f6b52', '#f3ead9', '#6a5a94'][i % 5])), `<path d="M160 -340 q20 -14 40 0 q20 -14 40 0 v34 q-20 -14 -40 0 q-20 -14 -40 0z" fill="#fff6e2" stroke="#3a3f55" stroke-width="4"/>`],
    ['ゆ', '銭湯', '#efe6d4', '#2c5d86', '#3b4452', `<path d="M42 -48 q22 -20 42 0 t42 0 t42 0 t42 0 v14 h-168z" fill="#5aa6c9"/>${many(3, i => `<path class="em-smoke" d="M${74 + i * 48} -74 q12 -14 0 -28 q-12 -14 0 -28" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"/>`)}`, `<path d="M318 -330 l7 -210 h26 l7 210z" fill="#a9a094"/><path d="M325 -516 h26 M323 -470 h30" stroke="#8c8377" stroke-width="7"/><g class="em-smoke">${C(340, -560, 14, '#fff')}${C(356, -588, 20, '#fff')}${C(344, -622, 26, '#fff')}</g>`]
  ];
  const shop = ([ch, name, wall, awn, trim, goods, extra], i) => {
    const roof = i === 5 ? `<path d="M-26 -262 Q110 -286 200 -372 Q290 -286 426 -262 l-8 24 h-436z" fill="${trim}"/>` : i % 2 ? `<path d="M-14 -300 h428 l-20 -40 h-388z" fill="${trim}"/>` : `<path d="M-20 -262 L200 -352 L420 -262z" fill="${trim}"/>`;
    return `<g transform="translate(${i * GAP} 0)" class="em-shop" data-i="${i}">
      ${extra.includes('h30 v58') || extra.includes('-540') || i === 5 ? extra : ''}${R(0, -300, 400, 300, wall)}${roof}
      ${R(0, -12, 400, 12, trim)}${R(28, -160, 192, 126, '#fff', 'opacity=".55"')}${R(262, -156, 92, 144, '#fff', 'opacity=".4"')}
      ${i === 5 || extra.includes('h30 v58') ? '' : extra}
      <g class="em-goods">${goods}</g><path d="M28 -160 h192 v126 h-192z M28 -36 h192" fill="none" stroke="${trim}" stroke-width="7"/><path d="M262 -12 v-144 h92 v144" fill="none" stroke="${trim}" stroke-width="7"/>${C(342, -80, 4, trim)}
      ${many(10, k => `<path d="M${k * 40} -206 h40 v30 q-20 18 -40 0z" fill="${k % 2 ? '#fffaf0' : awn}"/>`)}${R(-4, -212, 408, 9, trim)}
      <rect x="100" y="-272" width="200" height="50" rx="5" fill="#fffaf0" stroke="${trim}" stroke-width="5"/><text x="200" y="-235" text-anchor="middle" font-size="34" font-weight="800" fill="${trim}">${name}</text>
      ${i === 5 ? `<path d="M266 -156 h84 v56 h-26 v-8 h-4 v8 h-24 v-8 h-4 v8 h-26z" fill="#2c5d86"/><text x="308" y="-114" text-anchor="middle" font-size="36" font-weight="800" fill="#fff">ゆ</text>` : ''}
    </g>`;
  };
  /* 夜の灯り（暗さの膜より上にかさねる） */
  const light = (_, i) => `<g transform="translate(${i * GAP} 0)" class="em-light" data-l="${i}"><path d="M20 0 L-60 74 H300 L228 0z M262 0 L230 74 H440 L354 0z" fill="url(#em-floor)"/><ellipse cx="190" cy="-110" rx="330" ry="230" fill="url(#em-halo)"/>${R(28, -160, 192, 126, '#ffd36e', 'opacity=".62"')}${R(262, -156, 92, 144, '#ffc552', 'opacity=".55"')}<rect x="100" y="-272" width="200" height="50" rx="5" fill="#ffe7a8"/><text x="200" y="-235" text-anchor="middle" font-size="34" font-weight="800" fill="#5a3420">${SHOP[i][1]}</text></g>`;
  const pop = (_, i) => `<g transform="translate(${i * GAP + 200} -400)" class="em-pop" data-p="${i}"><g><rect x="-105" y="-36" width="210" height="60" rx="30" fill="#b5432f"/><text y="6" text-anchor="middle" font-size="31" font-weight="800" fill="#fff">+1,000 円</text></g></g>`;
  const person = (x, c, h = 0) => `<g transform="translate(${x} 0)">${C(0, -112, 17, '#4a3626')}${`<path d="M-22 -34 q-2 -56 22 -58 q24 2 22 58z" fill="${c}"/>`}<path d="M-9 -34 v34 M9 -34 v34" stroke="#33302e" stroke-width="10"/>${h ? '<path d="M14 -76 l26 10" stroke="#e8c8a4" stroke-width="8" stroke-linecap="round"/>' : ''}</g>`;
  const tree = x => `<g transform="translate(${x} 0)">${R(-7, -92, 14, 92, '#6d4a2c')}${C(0, -140, 52, '#4c7d4d')}${C(-34, -112, 34, '#5a8c56')}${C(34, -114, 36, '#457247')}</g>`;
  const lamp = x => `<g transform="translate(${x} 0)">${R(-4, -230, 8, 230, '#3b3f4c')}<path d="M-18 -230 h36 l-7 -34 h-22z" fill="#e8dcb8"/></g>`;
  const back = () => many(26, i => { const h = 110 + rnd() * 170, w = 110 + rnd() * 90, x = -900 + i * 190; return `${R(x, -h, w, h, ['#c9b79c', '#b7c0c4', '#d3c3ae', '#aeb6a4'][i % 4])}<path d="M${x - 10} ${-h} l${w / 2 + 10} -48 l${w / 2 + 10} 48z" fill="${['#8d6a55', '#6c7b88', '#7c6a62'][i % 3]}"/>${many(2, k => R(x + 20 + k * (w / 2 - 6), -h + 28, 24, 30, '#f5efe0', 'opacity=".7"'))}`; });
  const hill = (a, b, seed) => { let p = `M-1600 40`; for (let i = 0; i <= 34; i++) p += ` L${-1600 + i * 180} ${-(a + Math.sin(i * .9 + seed) * b + Math.sin(i * .37 + seed) * b * .8)}`; return p + ' L4700 40z'; };
  stage.insertAdjacentHTML('afterbegin', `<div class="em-sky"></div><div class="em-stars"></div><div class="em-sun"></div><div class="em-moon"></div>
    <svg class="em-svg" aria-hidden="true"><defs><linearGradient id="em-floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd36e" stop-opacity=".6"/><stop offset="1" stop-color="#ffd36e" stop-opacity="0"/></linearGradient><radialGradient id="em-halo"><stop offset="0" stop-color="#ffc552" stop-opacity=".5"/><stop offset="1" stop-color="#ffc552" stop-opacity="0"/></radialGradient></defs>
      <g data-g="h1"><path d="${hill(330, 70, 1)}" fill="#8fa9b8"/></g><g data-g="h2"><path d="${hill(200, 50, 4)}" fill="#7f9c86"/></g><g data-g="bk">${back()}</g>
      <g data-g="tw"><rect x="-6000" y="0" width="16000" height="900" fill="#b9a88c"/><rect x="-6000" y="0" width="16000" height="16" fill="#d8c9ac"/><rect x="-6000" y="96" width="16000" height="900" fill="#8f836f"/>
        ${tree(-300)}${tree(-560)}${lamp(-150)}${SHOP.map(shop).join('')}${many(5, i => (i % 2 ? tree : lamp)(480 + i * GAP))}${person(-90, '#2b4f8a', 1)}${[['#e8e1d2', 236], ['#5b8f62', 236], ['#3f6d8f', 236], ['#fffaf0', 236], ['#7a5a86', 236], ['#2c5d86', 236]].map(([c, x], i) => person(i * GAP + x, c)).join('')}${tree(3330)}${tree(3560)}</g>
      <rect class="em-dark" width="100%" height="100%" fill="#0c1238"/><g data-g="li">${SHOP.map(light).join('')}${SHOP.map(pop).join('')}</g></svg>
    <div class="em-man">${window.AZAKEI_OSATSU_SVG || ''}<span class="em-zz" aria-hidden="true">すやすや</span></div>
    <p class="em-hud"><span>お札 <b>1</b> 枚</span><span>町の売上 <b data-sum>0</b> 円</span></p>`);
  const $ = q => root.querySelector(q), g = Object.fromEntries([...root.querySelectorAll('[data-g]')].map(e => [e.dataset.g, e])), man = $('.em-man');

  /* ---- 場面：カメラの場所（店の番号）・引き・空の色 ---- */
  const SC = [
    { at: -1.15, sky: ['#2a3a72', '#e79a72'], dark: .3, day: .02 }, { at: 0, sky: ['#7db3da', '#fbe3bd'], dark: 0, day: .16 }, { at: 1, sky: ['#5ea5dc', '#d5ecf5'], dark: 0, day: .3 },
    { at: 2, sky: ['#4a98d8', '#c9e8f6'], dark: 0, day: .45 }, { at: 3, sky: ['#4f9cd8', '#d9ecee'], dark: 0, day: .56 }, { at: 4, sky: ['#5a7fb8', '#f6c48a'], dark: .14, day: .78 },
    { at: 5, sky: ['#2f3a78', '#ea8a5c'], dark: .36, day: .95 }, { at: 5, far: 1, sky: ['#070b24', '#28306a'], dark: .66, day: 1.6 }, { at: 5, far: 1, sky: ['#070b24', '#28306a'], dark: .66, day: 1.7 }, { at: 5, far: 1, sky: ['#0b1030', '#3a2f62'], dark: .62, day: 1.8 }
  ];
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), mix = (a, b, t) => a + (b - a) * t, mc = (a, b, t) => { const x = hex(a), y = hex(b); return `rgb(${x.map((v, i) => Math.round(mix(v, y[i], t))).join(',')})`; }, ss = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
  let stop = 6, shown = -1, sum = 0, was = -1;
  const setSum = n => { const from = sum; sum = n; const e = $('[data-sum]'); if (reduce) { e.textContent = n.toLocaleString('ja-JP'); return; } const t0 = performance.now(); const f = t => { if (sum !== n) return; const k = Math.min(1, (t - t0) / 600); e.textContent = (Math.round(mix(from, n, k) / 100) * 100).toLocaleString('ja-JP'); if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); };
  const scene = k => {
    if (k === shown) return; shown = k; steps.forEach((e, i) => e.classList.toggle('is-now', i === k));
    root.querySelectorAll('.mg-nav a').forEach((a, i) => { a.classList.toggle('is-on', i === k); i === k ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); });
    stage.classList.toggle('is-first', !k);
    lights();
  };
  const lights = () => {
    const far = SC[shown].far, n = far ? (shown === 8 ? stop : 6) : Math.max(0, shown);
    root.querySelectorAll('[data-l]').forEach((e, i) => e.classList.toggle('is-on', i < n)); root.querySelectorAll('[data-p]').forEach((e, i) => e.classList.toggle('is-on', !far && i === shown - 1));
    stage.classList.toggle('is-sleep', !!far); setSum(n * 1000); frame();
  };
  const frame = () => {
    const W = stage.clientWidth, H = stage.clientHeight, mid = innerHeight * .55; let k = 0, pos = 0;
    steps.forEach((e, i) => { const r = e.getBoundingClientRect(); if (r.top <= mid) { k = i; const t = Math.min(1, (mid - r.top) / r.height); pos = t > .78 ? i + ss((t - .78) / .44) : t < .22 && i ? i - 1 + ss(.5 + t / .44) : i; } });
    pos = Math.min(SC.length - 1, pos); if (reduce) pos = k; const a = Math.floor(pos), b = Math.min(SC.length - 1, a + 1), t = pos - a, A = SC[a], B = SC[b];
    if (k !== shown) { scene(k); return; }
    const small = W <= 860, base = small ? H * .44 : H * .84, near = small ? Math.min(.62, H * .4 / 520) : Math.min(1.15, H / 760), wide = (W * (small ? .96 : .92)) / (GAP * 5 + 460);
    const f = mix(A.far || 0, B.far || 0, t), s = Math.exp(mix(Math.log(near), Math.log(wide), f)), at = mix(A.at, B.at, t);
    const cx = mix((at * GAP + 200), (GAP * 5 + 400) / 2, f), fx = mix(small ? W * .5 : W * .68, W * .5, f), tx = fx - cx * s;
    const put = (n, p, z = s) => g[n].setAttribute('transform', `translate(${(fx - cx * z * p).toFixed(1)} ${base.toFixed(1)}) scale(${z.toFixed(4)})`);
    const far = Math.max(s, near * .5); put('h1', .16, far * 1.15); put('h2', .3, far * 1.1); put('bk', .62, Math.max(s, near * .3)); g.tw.setAttribute('transform', `translate(${tx.toFixed(1)} ${base.toFixed(1)}) scale(${s.toFixed(4)})`); g.li.setAttribute('transform', g.tw.getAttribute('transform'));
    $('.em-sky').style.background = `linear-gradient(${mc(A.sky[0], B.sky[0], t)}, ${mc(A.sky[1], B.sky[1], t)} ${Math.round(base / H * 100)}%)`;
    const dark = mix(A.dark, B.dark, t), day = mix(A.day, B.day, t); $('.em-dark').setAttribute('opacity', dark.toFixed(3)); $('.em-stars').style.opacity = Math.max(0, (dark - .3) * 2.6).toFixed(2); stage.style.setProperty('--night', Math.min(1, Math.max(0, (dark - .08) * 2.4)).toFixed(2));
    const arc = (e, d) => { const x = mix(-.06, 1.06, d), y = small ? .4 - Math.sin(d * Math.PI) * .27 : .8 - Math.sin(d * Math.PI) * .66; e.style.transform = `translate(${(x * W).toFixed(0)}px, ${(y * H).toFixed(0)}px)`; }; arc($('.em-sun'), Math.min(1.1, day)); arc($('.em-moon'), Math.max(-.1, day - 1));
    /* お札マン：昼は画面のきまった場所で歩き、夜は、いまいる店の前へ */
    const shopAt = shown === 8 ? stop - 1 : 5, mx = f > .5 ? tx + ((f > .98 ? shopAt : 5) * GAP + 200) * s : fx - 130 * s * (1 - f) * (shown ? 1 : .2), mw = Math.max(small ? 40 : 62, 170 * s);
    man.style.width = mw + 'px'; man.style.transform = `translate(${(mx - mw / 2).toFixed(1)}px, ${(base + 46 * s - mw * .82).toFixed(1)}px)`;
    const walk = Math.abs(pos - was) > .0004 && t > .01 && t < .99; if (was >= 0) stage.classList.toggle('is-back', pos < was && walk); stage.classList.toggle('is-walk', walk && !reduce); was = pos;
  };
  let raf = 0, idle = 0; const kick = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; frame(); }); clearTimeout(idle); idle = setTimeout(() => stage.classList.remove('is-walk', 'is-back'), 140); };
  addEventListener('scroll', kick, { passive: true }); addEventListener('resize', kick);

  /* ---- もし、途中でしまったら ---- */
  const picks = $('[data-stop]'); picks.innerHTML = SHOP.map((x, i) => `<button type="button" data-n="${i + 1}" aria-pressed="false">${x[1]}</button>`).join('');
  picks.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; stop = +b.dataset.n; picks.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    const left = SHOP.slice(stop).map(x => x[1]); $('[data-stopres]').innerHTML = left.length ? `<b>町の売上は ${(stop * 1000).toLocaleString('ja-JP')} 円。</b>お札は 1 枚のままなのに、${left.join('・')}には、お客さんが来ません。` : '<b>町の売上は 6,000 円。</b>6 軒ぜんぶに、灯りがつきました。'; lights(); });
  root.classList.add('is-ready'); scene(0); frame();

  /* ================= 7 日間の町 ================= */
  const box = document.querySelector('[data-nanoka]'); if (!box) return;
  const SH = 12, BILL = 4, DAYS = 7, SLOT = 3; s0 = 4242; const U = Array.from({ length: BILL }, () => Array.from({ length: DAYS * SLOT }, () => [rnd(), rnd(), rnd()]));
  const run = m => {   // m: { k: 期限, b: おまけ, i: 掲示板 }
    const lit = Array.from({ length: DAYS }, () => Array(SH).fill(0)), at = [0, 3, 6, 9], hold = [0, 0, 0, 0]; let n = 0, rush = 0, later = 0, none = 0;
    for (let d = 0; d < DAYS; d++) for (let c = 0; c < SLOT; c++) for (let b = 0; b < BILL; b++) {
      const u = U[b][d * SLOT + c], a = u[0] < (m.b ? .28 : .55), z = !a && u[1] < (m.i ? .12 : .45), must = m.k && hold[b] >= 2;
      if ((a || z) && !must) { hold[b]++; a ? later++ : none++; continue; }
      if (a || z) rush++; hold[b] = 0; at[b] = (at[b] + 1 + Math.floor(u[2] * (SH - 1))) % SH; lit[d][at[b]]++; n++;
    }
    return { lit, n, sum: n * 1000, rush, later, none, cost: m.b ? n * 50 : 0, nights: lit.map(x => x.filter(Boolean).length) };
  };
  window.AZAKEI_SATSU = { run };   // 点検用
  const ME = { k: ['限', '使う期限をつける', 'もらってから 3 回めの買い物どきまでに使う', '急いで使うので、いらない物まで買うかもしれません。'], b: ['増', '使うと 50 円ぶんのおまけ', '「あとで使おう」という人がへる', 'おまけのお金を、町のだれかが出しつづけることになります。'], i: ['板', 'ほしい物とお店の掲示板', '「買いたい物が見つからない」人がへる', '毎日だれかが書きかえないと、古い知らせばかりになります。'] };
  const m = { k: false, b: false, i: false }, zero = run({}); let msg = '';
  box.innerHTML = `<div class="nn"><div class="nn-ctl"><p class="cg-l">しかけは、2 つまで</p>${Object.entries(ME).map(([k, x]) => `<button type="button" data-m="${k}" aria-pressed="false"><b>${x[0]}</b><span>${x[1]}<small>${x[2]}</small></span></button>`).join('')}<p class="nn-msg" role="status"></p></div><div class="nn-town" role="img"></div></div>
    <div class="nn-out"><dl class="cg-nums"></dl><p class="cg-say" aria-live="polite"></p><p class="nn-goal"></p></div>`;
  const q = x => box.querySelector(x), HH = Array.from({ length: SH }, () => [26 + rnd() * 18, rnd()]);
  const paint = () => {
    const r = run(m), on = Object.keys(ME).filter(k => m[k]); box.querySelectorAll('[data-m]').forEach(b => b.setAttribute('aria-pressed', String(m[b.dataset.m]))); q('.nn-msg').textContent = msg;
    q('.nn-town').setAttribute('aria-label', `7 日間に灯りがついた店の数：${r.nights.map((x, i) => `${i + 1} 日め ${x} 軒`).join('、')}`);
    q('.nn-town').innerHTML = r.lit.map((row, d) => `<div class="nn-day"><span>${d + 1} 日め</span><svg viewBox="0 0 600 62" preserveAspectRatio="none">${row.map((v, i) => { const x = i * 50 + 3, h = HH[i][0], y = 60 - h; return `<g class="${v ? 'is-on' : ''}" style="transition-delay:${reduce ? 0 : d * 60 + i * 18}ms"><path d="${HH[i][1] > .5 ? `M${x} 60 v${-h} h44 v${h}z` : `M${x} 60 v${-h + 8} l22 -14 l22 14 v${h - 8}z`}"/><rect x="${x + 8}" y="${y + 13}" width="11" height="11"/><rect x="${x + 25}" y="${y + 13}" width="11" height="11"/></g>`; }).join('')}<path class="nn-gr" d="M0 60.5 H600"/></svg><em>${r.nights[d]} 軒</em></div>`).join('');
    q('.cg-nums').innerHTML = [['お札の枚数', BILL, '枚'], ['使われた回数', r.n, '回'], ['町の売上', r.sum.toLocaleString('ja-JP'), '円'], ['急いで使った', r.rush, '回'], ['おまけに出したお金', r.cost.toLocaleString('ja-JP'), '円'], ['灯りがついた店', r.nights.reduce((a, b) => a + b, 0), '軒（7 日間のべ）']].map(([a, b, c]) => `<div><dt>${a}</dt><dd><b>${b}</b>${c}</dd></div>`).join('');
    q('.cg-say').innerHTML = on.length ? `<b>変わったこと</b>お札は 4 枚のまま、使われた回数は ${zero.n} 回から ${r.n} 回に。<br>${on.map(k => `<b class="is-gap">すき間</b>${ME[k][3]}`).join('<br>')}` : `<b class="is-gap">止まるわけ</b>「あとで使おう」が ${r.later} 回、「買いたい物が見つからない」が ${r.none} 回。`;
    const ok = [r.n >= 50, r.rush === 0, r.cost <= 3000], win = ok.every(Boolean);
    q('.nn-goal').innerHTML = `<b>${win ? '町内会長の依頼に、こたえられました' : '町内会長の依頼'}</b>${['50 回以上使われる', '急いで使う人はなし', 'おまけに出すお金は 3,000 円まで'].map((x, i) => `<span class="${ok[i] ? 'is-ok' : ''}">${x}<i class="sr-only">${ok[i] ? '（できている）' : '（まだ）'}</i></span>`).join('')}`;
  };
  box.addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (!b) return; const k = b.dataset.m; msg = ''; if (!m[k] && Object.values(m).filter(Boolean).length >= 2) msg = 'しかけは 2 つまで。どれかを、はずしてからえらびます。'; else m[k] = !m[k]; paint(); });
  paint();
})();
