/* ================================================================
   suido.js — 経済ラボ：人がへる町の水道代（人口減少と、インフラの費用の分けあい・近づいてから読みこむ・数字はたとえ）
   ・人口 1 万人の町。何もしないと、毎年 1.5% ずつ人がへる（30 年で約 6,350 人）
   ・水道の費用は、いまは年 1.2 億円。水道管が古くなるので、毎年 2% ずつ（30 年で 1.6 倍に）ふえる。人がへっても、管の長さは変わらない
   ・1 人あたりの水道代（月）＝ 費用 ÷ 人口 ÷ 12。いまは 1,000 円
   ・できること：施設をまとめる（0〜2・1 段で費用 12% へる・遠くの家は不便に）／住んでもらう工夫（0〜2・1 段で人のへり方 0.4% ゆるやか・年 500 万円）／町の税で一部を払う（0〜50%）
   ・3 つのミッション。クリアの数が自己ベスト（azakei_suido・/ 3）。見た目は suido.css
   ================================================================ */
(function () {
  const box = document.querySelector('[data-suido]');
  if (!box || box.dataset.ready) return;
  box.dataset.ready = '1';
  if (!document.querySelector('link[href^="suido.css"]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'suido.css?v=' + ((document.currentScript && document.currentScript.src.split('v=')[1]) || '1'); document.head.appendChild(l); }
  const KEY = 'azakei_suido', P0 = 10000, C0 = 1.2e8, Y = 30;
  const year = (s, t) => { const r = .015 - .004 * s.m, P = P0 * Math.pow(1 - r, t), C = C0 * (1 + .02 * t) * (1 - .12 * s.g) + 5e6 * s.m, raw = C / (P * 12); return { P, C, raw, bill: raw * (1 - s.t / 100), tax: C * s.t / 100 }; };
  const getB = () => { try { return +localStorage.getItem(KEY) || 0; } catch (e) { return 0; } };
  const yen = n => `${Math.round(n).toLocaleString('ja-JP')} 円`;
  const MS = [
    ['look', '何もしないと、30 年後の水道代（1 人・月）はいくら？ まずは「30 年を早送り」を押してみよう。'],
    ['notax', '町の税を使わずに（0% のまま）、30 年後の水道代を 2,000 円以下にしよう。'],
    ['low', '税も使ってよいので、30 年後の水道代を 1,500 円以下にしよう。']
  ];
  let st = null, anim = 0;
  const seg = (k, opts) => `<div class="sd-seg" role="group" data-g="${k}">${opts.map(([v, t]) => `<button type="button" data-v="${v}" aria-pressed="false">${t}</button>`).join('')}</div>`;
  const intro = () => {
    const b = getB();
    box.innerHTML = `<div class="sd-intro">
      <div class="sd-mini" aria-hidden="true">${Array.from({ length: 12 }, (_, i) => `<i style="--i:${i}"></i>`).join('')}<span class="sd-pipe"></span></div>
      <div><p class="sd-kicker">人はへっても、水道管はへらない</p><h3 class="sd-h">人がへる町の水道代</h3>
      <p class="sd-p">人口 1 万人の町。人は少しずつへっていきますが、町じゅうにはりめぐらされた水道管の長さは変わりません。しかも管は古くなり、直す費用はふえていきます。同じ費用を少ない人で分けると、1 人あたりの水道代は？ 町の 30 年を早送りして、できることを考えよう（数字はたとえ）。</p>
      <p class="sd-best">${b ? `ミッション <b>${b}</b> / 3 クリア` : 'はじめての実験'}</p>
      <button type="button" class="sd-go" data-a="start">町を見る</button></div></div>`;
  };
  const start = () => {
    st = { m: 0, ok: 0, g: 0, m2: 0, t: 0, done: false, shown: Y };
    st.m2 = 0;
    box.innerHTML = `<div class="sd-play">
      <div class="sd-mission" data-k="mis"></div>
      <div class="sd-ctl">
        <div><p>施設をまとめる</p>${seg('g', [[0, 'しない'], [1, '少し'], [2, 'たくさん']])}<small>費用がへるが、遠くの家は不便に</small></div>
        <div><p>住んでもらう工夫</p>${seg('mv', [[0, 'しない'], [1, '少し'], [2, 'たくさん']])}<small>子育て・移住の支援（年 500 万円ずつ）</small></div>
        <div><p>町の税で払う</p>${seg('t', [[0, '0%'], [10, '10%'], [30, '30%'], [50, '50%']])}<small>水道代は下がるが、ほかに使えるお金がへる</small></div>
      </div>
      <div class="sd-town"><div class="sd-houses" data-k="houses">${Array.from({ length: 40 }, (_, i) => `<i style="--i:${i}"></i>`).join('')}</div><span class="sd-pipe2"></span><p class="sd-yr"><b data-k="yr">30</b> 年後</p></div>
      <div class="sd-chart"><div class="sd-bars" data-k="bars"></div><div class="sd-ax"><span>いま</span><span>10 年後</span><span>20 年後</span><span>30 年後</span></div></div>
      <div class="sd-meters"><div><p>人口</p><b data-k="pop"></b></div><div><p>水道代（1 人・月）</p><b data-k="bill"></b><small data-k="billc"></small></div><div><p>町の税から（年）</p><b data-k="tax"></b></div></div>
      <button type="button" class="sd-go sd-play-btn" data-a="play">30 年を早送り</button>
      <p class="sd-fb" data-k="fb" aria-live="polite"></p>
      <button type="button" class="sd-go sd-next" data-a="next" hidden>次のミッション</button></div>`;
    mission(); draw();
  };
  const q = s => box.querySelector(`[data-k="${s}"]`);
  const S = () => ({ g: st.g, m: st.m2, t: st.t });
  const draw = () => {
    const s = S(), ys = Array.from({ length: Y + 1 }, (_, t) => year(s, t)), mx = 3000, sh = st.shown;
    box.querySelectorAll('[data-g]').forEach(g => g.querySelectorAll('[data-v]').forEach(b => { const key = g.dataset.g === 'mv' ? 'm2' : g.dataset.g; b.setAttribute('aria-pressed', String(String(st[key]) === b.dataset.v)); }));
    q('bars').innerHTML = ys.map((y, t) => `<i class="${t > sh ? 'is-future' : ''}${y.bill > 2000 ? ' is-high' : ''}" style="--h:${Math.min(100, y.bill / mx * 100).toFixed(1)}%;--t:${(y.raw - y.bill) / mx * 100}%" title="${t} 年後 ${yen(y.bill)}"></i>`).join('');
    const y = ys[sh];
    q('yr').textContent = sh;
    const live = Math.round(y.P / P0 * 40);
    box.querySelectorAll('[data-k="houses"] i').forEach((h, i) => h.classList.toggle('is-empty', i >= live));
    q('pop').textContent = `${Math.round(y.P).toLocaleString('ja-JP')} 人`;
    q('bill').textContent = yen(y.bill); q('bill').className = y.bill > 2000 ? 'is-high' : y.bill <= 1500 ? 'is-ok' : '';
    q('billc').textContent = `いまは ${yen(ys[0].bill)}`;
    q('tax').textContent = st.t ? `${Math.round(y.tax / 1e4).toLocaleString('ja-JP')} 万円` : 'なし';
    box.querySelector('.sd-town').classList.toggle('is-compact', st.g > 0);
    box.querySelector('.sd-town').style.setProperty('--g', st.g);
    if (sh !== Y) return;
    const m = MS[st.m], b30 = ys[Y].bill;
    if (!st.done && m[0] === 'look' && st.played) clear(true, `30 年後は ${yen(b30)}。いまの ${yen(ys[0].bill)} の約 ${(b30 / ys[0].bill).toFixed(1)} 倍です。人が約 3 分の 2 にへるのに、水道管は古くなって直す費用がふえるので、1 人ぶんの負担が重くなります。`);
    if (!st.done && m[0] === 'notax' && st.t === 0 && b30 <= 2000) clear(true, `税を使わずに ${yen(b30)}。施設をまとめて費用をへらしたり、住む人のへり方をゆるやかにしたりする工夫です。ただ、まとめると遠くの家は不便になります。どこまでまとめるかは、町の人と話し合って決めることです。`);
    if (!st.done && m[0] === 'low' && b30 <= 1500) clear(true, `${yen(b30)}！ ただし、町の税から年 ${Math.round(ys[Y].tax / 1e4).toLocaleString('ja-JP')} 万円を使っています。水道を使う人が払うか、町のみんなの税で払うか。どちらにも、よい点と気になる点があります。`);
  };
  const play = () => {
    clearInterval(anim); st.shown = 0; st.played = false; draw();
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) { st.shown = Y; st.played = true; draw(); return; }
    anim = setInterval(() => { if (!st) return clearInterval(anim); st.shown++; if (st.shown >= Y) { st.shown = Y; st.played = true; clearInterval(anim); } draw(); }, 90);
  };
  const mission = () => {
    const m = MS[st.m];
    st.done = false;
    q('mis').innerHTML = `<span class="sd-mno">ミッション ${st.m + 1} / 3</span><b>${m[1]}</b>`;
    q('mis').classList.remove('is-in'); void q('mis').offsetWidth; q('mis').classList.add('is-in');
    q('fb').className = 'sd-fb'; q('fb').innerHTML = m[0] === 'look' ? '' : 'ボタンを切りかえてみよう。結果は 30 年後の数字で見ます。';
    box.querySelectorAll('.sd-ctl button').forEach(b => { b.disabled = m[0] === 'look'; });
    box.querySelector('[data-a="next"]').hidden = true;
  };
  const clear = (ok, text) => {
    st.done = true; if (ok) st.ok++;
    q('fb').className = 'sd-fb ' + (ok ? 'is-ok' : 'is-ng');
    q('fb').innerHTML = `<b>${ok ? 'クリア！' : 'ざんねん'}</b>${text}`;
    const nx = box.querySelector('[data-a="next"]'); nx.hidden = false; nx.textContent = st.m + 1 < MS.length ? '次のミッション' : '結果を見る';
  };
  const TITLE = [[3, '町の未来の設計士', '極'], [2, '町のことを考える人', '良'], [1, '役場の見習い', '見'], [0, 'これから覚えよう', '初']];
  const finish = () => {
    clearInterval(anim);
    const s = st; st = null;
    const prev = getB(), best = s.ok > prev;
    try { if (best) localStorage.setItem(KEY, String(s.ok)); } catch (e) {}
    const ti = TITLE.findIndex(x => s.ok >= x[0]);
    box.innerHTML = `<div class="sd-end">
      <span class="sd-eseal" aria-hidden="true">${TITLE[ti][2]}</span>
      <p class="sd-big"><b>${s.ok}</b> / 3 クリア</p>
      <p class="sd-title">${TITLE[ti][1]}${best ? '<em>自己ベスト更新</em>' : prev ? `<small>自己ベスト ${prev} / 3</small>` : ''}</p>
      <div class="sd-three">
        <div><p>へらない費用</p><small>水道管・道路・橋などは、使う人がへっても長さは同じ。古くなれば直す費用もかかる</small></div>
        <div><p>分ける人がへる</p><small>同じ費用を少ない人で分けるので、1 人あたりの負担が重くなる</small></div>
        <div><p>えらぶ道</p><small>まとめる・人をふやす工夫・税で支える。どれにも、よい点と困る点がある</small></div>
      </div>
      <div class="sd-sum"><p><b>みんなで決めること</b>人口がへっていく町は、日本のあちこちにあります。水道だけでなく、道路、学校、病院、バスも同じなやみをかかえています。どこまで便利さを残し、だれがどれだけ払うか。数字で見通しを立てて、話し合って決めていくことが大切です。<a href="glossary.html#infrastructure">インフラ</a>・<a href="glossary.html#fixed-variable">固定費と変動費</a>・<a href="glossary.html#aging">少子高齢化</a>（用語辞典）</p></div>
      <button type="button" class="sd-go" data-a="start">もう一度、町を見る</button></div>`;
    window.AZAKEI_TALK && window.AZAKEI_TALK(box.querySelector('.sd-end'), 'suido', ti, TITLE.length);
  };
  box.addEventListener('click', e => {
    const v = e.target.closest('[data-v]');
    if (v && st && !v.disabled) { const g = v.closest('[data-g]').dataset.g, key = g === 'mv' ? 'm2' : g; st[key] = +v.dataset.v; clearInterval(anim); st.shown = Y; draw(); return; }
    const a = e.target.closest('[data-a]'); if (!a) return;
    if (a.dataset.a === 'start') start();
    else if (a.dataset.a === 'play' && st) play();
    else if (a.dataset.a === 'next' && st && st.done) { st.m++; if (st.m >= MS.length) finish(); else { mission(); draw(); } }
  });
  intro();
})();
