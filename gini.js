/* ================================================================
   gini.js — 経済ラボ：100 人の村の、お金の分け方（ローレンツ曲線とジニ係数・近づいてから読みこむ）
   ・100 人の村を、1 年の収入の少ない順に 10 人ずつ 10 組に分ける（金額はたとえ・村の合計 5,000 万円）
   ・税率のつまみと、集め方（みんな同じ率／500 万円をこえた分だけ）を動かすと、集めた税を全員に同じ額ずつ配る
     → 10 組の棒（手取り・もらった分）と、ローレンツ曲線・ジニ係数が動く
   ・ジニ係数は、10 組で計算（台形の面積から）。0 はみんな同じ、1 に近いほど差が大きい
   ・3 つのミッション。クリアの数が自己ベスト（azakei_gini・/ 3）。見た目は gini.css
   ================================================================ */
(function () {
  const box = document.querySelector('[data-gini]');
  if (!box || box.dataset.ready) return;
  box.dataset.ready = '1';
  if (!document.querySelector('link[href^="gini.css"]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'gini.css?v=' + ((document.currentScript && document.currentScript.src.split('v=')[1]) || '1'); document.head.appendChild(l); }
  const KEY = 'azakei_gini', BASE = [100, 180, 240, 300, 360, 430, 510, 620, 800, 1460], LINE = 500, MAXV = 1460;
  const getB = () => { try { return +localStorage.getItem(KEY) || 0; } catch (e) { return 0; } };
  const sum = a => a.reduce((s, v) => s + v, 0);
  const gini = a => { const v = [...a].sort((x, y) => x - y), t = sum(v); let c = 0, ar = 0; v.forEach(x => { const p = c; c += x / t; ar += (p + c) / 2 / v.length; }); return Math.max(0, 1 - 2 * ar); };
  const calc = (t, mode, eq) => {
    if (eq) { const m = sum(BASE) / BASE.length; return { net: BASE.map(() => m), take: BASE.map((x) => Math.max(0, x - m)), give: BASE.map(x => Math.max(0, m - x)), pot: 0, eq: true }; }
    const take = BASE.map(x => mode === 'flat' ? x * t : Math.max(0, x - LINE) * t), pot = sum(take), g = pot / BASE.length;
    return { net: BASE.map((x, i) => x - take[i] + g), take, give: BASE.map(() => g), pot, g };
  };
  const MS = [
    ['eq', '「全員同じにしてみる」を押して、曲線がどうなるか見てみよう。'],
    ['low', '税率と集め方を動かして、ジニ係数を 0.30 より小さくしよう。'],
    ['quiz', 'ジニ係数が「1」に近いのは、どんな村？', ['100 人がみんな同じだけ持つ村', '1 人が、ほとんど全部を持つ村', '半分の人が、のこりの人より少し多く持つ村'], 1]
  ];
  let st = null;
  const P = (x, y) => `${(24 + x * 200).toFixed(1)},${(216 - y * 200).toFixed(1)}`;
  const intro = () => {
    const b = getB();
    box.innerHTML = `<div class="lz-intro">
      <div class="lz-mini" aria-hidden="true">${BASE.map((v, i) => `<i style="--h:${(v / MAXV * 100).toFixed(1)}%;--d:${i * 60}ms"></i>`).join('')}</div>
      <div><p class="lz-kicker">曲線 1 本で、差を見る</p><h3 class="lz-h">100 人の村の、お金の分け方</h3>
      <p class="lz-p">100 人の村を、1 年の収入が少ない順に 10 人ずつならべました（金額はたとえ）。いちばん多い組は、いちばん少ない組の約 15 倍。この差の大きさを、<b>ローレンツ曲線</b>と<b>ジニ係数</b>で見てみよう。税を集めて全員に配ると、曲線はどう動く？</p>
      <p class="lz-best">${b ? `ミッション <b>${b}</b> / 3 クリア` : 'はじめての実験'}</p>
      <button type="button" class="lz-go" data-a="start">村を見る</button></div></div>`;
  };
  const start = () => {
    st = { m: 0, ok: 0, t: 0, mode: 'flat', eq: false, done: false };
    box.innerHTML = `<div class="lz-play">
      <div class="lz-mission" data-k="mis"></div>
      <div class="lz-main">
        <div class="lz-village"><div class="lz-bars" data-k="bars">${BASE.map((v, i) => `<div class="lz-col"><span class="lz-net"></span><span class="lz-give"></span><span class="lz-take"></span><small>${i + 1}</small></div>`).join('')}</div>
          <p class="lz-cap">収入の少ない順に、10 人ずつ 10 組（1 本 ＝ 1 人あたり）<span><i class="is-net"></i>手取り <i class="is-give"></i>配られた分 <i class="is-take"></i>税で集めた分</span></p></div>
        <div class="lz-curve">
          <svg viewBox="0 0 240 240" role="img" aria-label="ローレンツ曲線">
            <path class="lz-box" d="M24 16 V216 H224" />
            <text x="26" y="12" class="lz-axl">収入の合計</text><text x="224" y="234" class="lz-axl" text-anchor="end">人数（少ない順）</text>
            <polygon class="lz-area" data-k="area" points="" />
            <line class="lz-diag" x1="24" y1="216" x2="224" y2="16" /><text class="lz-dl" x="150" y="76" transform="rotate(-45 150 76)">みんな同じの線</text>
            <polyline class="lz-line" data-k="line" points="" />
          </svg>
          <p class="lz-g">ジニ係数 <b data-k="g"></b></p>
        </div>
      </div>
      <div class="lz-ctl">
        <div class="lz-mode" role="group" aria-label="税の集め方"><button type="button" data-mode="flat" aria-pressed="true">みんな同じ率</button><button type="button" data-mode="prog" aria-pressed="false">500 万円をこえた分だけ</button></div>
        <label class="lz-slide"><span>税率 <b data-k="tv">0</b>%</span><input type="range" min="0" max="60" step="5" value="0" data-k="rng" /></label>
        <button type="button" class="lz-eq" data-a="eq">全員同じにしてみる</button>
      </div>
      <dl class="lz-stats"><div><dt>集めた税（村全体）</dt><dd data-k="pot"></dd></div><div><dt>1 人に配る額</dt><dd data-k="per"></dd></div><div><dt>いちばん多い組 ÷ 少ない組</dt><dd data-k="ratio"></dd></div></dl>
      <div class="lz-ans" data-k="ans"></div>
      <p class="lz-fb" data-k="fb" aria-live="polite"></p>
      <button type="button" class="lz-go lz-next" data-a="next" hidden>次のミッション</button></div>`;
    mission(); draw();
  };
  const q = s => box.querySelector(`[data-k="${s}"]`);
  const draw = () => {
    const r = calc(st.t, st.mode, st.eq), g = gini(r.net);
    box.querySelectorAll('.lz-col').forEach((c, i) => {
      const own = r.net[i] - (r.eq ? r.give[i] : r.give[i]);
      c.querySelector('.lz-net').style.height = `${(Math.max(0, own) / MAXV * 100).toFixed(2)}%`;
      c.querySelector('.lz-give').style.height = `${(r.give[i] / MAXV * 100).toFixed(2)}%`;
      c.querySelector('.lz-take').style.height = `${(r.take[i] / MAXV * 100).toFixed(2)}%`;
    });
    const v = [...r.net].sort((a, b) => a - b), tot = sum(v); let c = 0;
    const pts = [P(0, 0)].concat(v.map((x, i) => { c += x / tot; return P((i + 1) / v.length, c); }));
    q('line').setAttribute('points', pts.join(' '));
    q('area').setAttribute('points', pts.join(' ') + ' ' + P(0, 0));
    q('g').textContent = g.toFixed(2);
    q('g').className = g < .3 ? 'is-low' : g > .35 ? 'is-high' : '';
    q('tv').textContent = Math.round(st.t * 100);
    q('pot').textContent = r.eq ? '—' : `${Math.round(r.pot * 10).toLocaleString('ja-JP')} 万円`;
    q('per').textContent = r.eq ? '—' : `${Math.round(r.g)} 万円`;
    q('ratio').textContent = `${(Math.max(...r.net) / Math.min(...r.net)).toFixed(1)} 倍`;
    const m = MS[st.m];
    if (!st.done && m[0] === 'low' && !st.eq && g < .3) clear(true, `ジニ係数 ${g.toFixed(2)}。集めた税を全員に同じ額ずつ配ると、少ない組ほど割合として多くもらうので、曲線が「みんな同じの線」に近づきます。ただ、税率を上げるほど、たくさんかせいだ人の手取りはへります。どこまで差を小さくするのがよいかは、みんなで話し合って決めることです。`);
  };
  const mission = () => {
    const m = MS[st.m];
    st.done = false; st.eq = false;
    q('mis').innerHTML = `<span class="lz-mno">ミッション ${st.m + 1} / 3</span><b>${m[1]}</b>`;
    q('mis').classList.remove('is-in'); void q('mis').offsetWidth; q('mis').classList.add('is-in');
    q('ans').innerHTML = m[2] ? m[2].map((t, k) => `<button type="button" data-o="${k}">${t}</button>`).join('') : '';
    q('fb').className = 'lz-fb'; q('fb').innerHTML = m[0] === 'low' ? 'つまみと、集め方のボタンを動かしてみよう。' : '';
    box.querySelector('[data-a="next"]').hidden = true;
  };
  const clear = (ok, text) => {
    st.done = true; if (ok) st.ok++;
    q('fb').className = 'lz-fb ' + (ok ? 'is-ok' : 'is-ng');
    q('fb').innerHTML = `<b>${ok ? 'クリア！' : 'ざんねん'}</b>${text}`;
    const nx = box.querySelector('[data-a="next"]'); nx.hidden = false; nx.textContent = st.m + 1 < MS.length ? '次のミッション' : '結果を見る';
  };
  const TITLE = [[3, '村の分け方博士', '極'], [2, '差が見える人', '良'], [1, '村の見習い', '見'], [0, 'これから覚えよう', '初']];
  const finish = () => {
    const s = st; st = null;
    const prev = getB(), best = s.ok > prev;
    try { if (best) localStorage.setItem(KEY, String(s.ok)); } catch (e) {}
    const ti = TITLE.findIndex(x => s.ok >= x[0]);
    box.innerHTML = `<div class="lz-end">
      <span class="lz-eseal" aria-hidden="true">${TITLE[ti][2]}</span>
      <p class="lz-big"><b>${s.ok}</b> / 3 クリア</p>
      <p class="lz-title">${TITLE[ti][1]}${best ? '<em>自己ベスト更新</em>' : prev ? `<small>自己ベスト ${prev} / 3</small>` : ''}</p>
      <div class="lz-three">
        <div><p>ローレンツ曲線</p><small>人を収入の少ない順にならべ、人数と収入を足していった線。みんな同じなら、まっすぐな対角線になる</small></div>
        <div><p>ジニ係数</p><small>対角線と曲線のあいだの広さから計算する。0 はみんな同じ、1 に近いほど差が大きい</small></div>
        <div><p>所得の再分配</p><small>税や社会保障で、多い人から集めて少ない人に回すと、曲線は対角線に近づく</small></div>
      </div>
      <div class="lz-sum"><p><b>差は、小さければ小さいほどよい？</b>差が大きすぎると、くらしに困る人がふえたり、生まれた家で将来が決まりやすくなったりします。一方で、がんばっても手取りがあまり変わらないと、働く気持ちがへるという考え方もあります。どのくらいの差なら納得できるかは、選挙などを通じて、みんなで決めていくことです。<a href="glossary.html#gini">ジニ係数</a>・<a href="glossary.html#redistribution">所得の再分配</a>・<a href="glossary.html#progressive-tax">累進課税</a>（用語辞典）</p></div>
      <button type="button" class="lz-go" data-a="start">もう一度、村を見る</button></div>`;
    window.AZAKEI_TALK && window.AZAKEI_TALK(box.querySelector('.lz-end'), 'gini', ti, TITLE.length);
  };
  box.addEventListener('input', e => { if (e.target.matches('[data-k="rng"]') && st) { st.eq = false; st.t = +e.target.value / 100; draw(); } });
  box.addEventListener('click', e => {
    const md = e.target.closest('[data-mode]');
    if (md && st) { st.mode = md.dataset.mode; st.eq = false; box.querySelectorAll('[data-mode]').forEach(b => b.setAttribute('aria-pressed', String(b === md))); draw(); return; }
    const o = e.target.closest('[data-o]');
    if (o && st && !st.done) { const m = MS[st.m], k = +o.dataset.o; box.querySelectorAll('[data-o]').forEach((b, j) => { b.disabled = true; if (j === m[3]) b.classList.add('is-ok'); else if (j === k) b.classList.add('is-ng'); }); clear(k === m[3], '1 人（1 組）がほとんど全部を持つと、曲線は右下にはりついて、最後に一気に上がります。対角線とのあいだが最も広くなり、ジニ係数は 1 に近づきます。反対に、みんな同じなら 0 です。'); return; }
    const a = e.target.closest('[data-a]'); if (!a) return;
    if (a.dataset.a === 'start') start();
    else if (a.dataset.a === 'eq' && st) { st.eq = true; draw(); if (!st.done && MS[st.m][0] === 'eq') clear(true, '全員が同じ収入になると、ローレンツ曲線は「みんな同じの線（対角線）」とぴったり重なり、ジニ係数は 0 になります。曲線が対角線から下にふくらむほど、差が大きいということです。'); }
    else if (a.dataset.a === 'next' && st) { st.m++; if (st.m >= MS.length) finish(); else { mission(); draw(); } }
  });
  intro();
})();
