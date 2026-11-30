/* ================================================================
   kisei.js — 経済ラボ：値段を決めてしまうと？（上限の値段・下限の値段・近づいてから読みこむ）
   ・文化祭のからあげ 1 カップ（たとえの数字）。買いたい数（需要）＝ 500 − 値段、つくれる数（供給）＝ 値段 − 100
     → 300 円で、買いたい数とつくれる数が 200 カップでそろう（均衡）
   ・値段のつまみを動かすと、グラフの横線と、屋台の前の行列・売れ残りの箱が動く
     安く決める（上限）→ 買いたい人 ＞ つくれる数 → 行列（買えない人）
     高く決める（下限）→ つくれる数 ＞ 買いたい人 → 売れ残り
   ・3 つのミッション。クリアの数が自己ベスト（azakei_kisei・/ 3）。見た目は kisei.css
   ================================================================ */
(function () {
  const box = document.querySelector('[data-kisei]');
  if (!box || box.dataset.ready) return;
  box.dataset.ready = '1';
  if (!document.querySelector('link[href^="kisei.css"]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'kisei.css?v=' + ((document.currentScript && document.currentScript.src.split('v=')[1]) || '1'); document.head.appendChild(l); }
  const KEY = 'azakei_kisei', EQ = 300, ICON = 20;
  const D = p => Math.max(0, 500 - p), S = p => Math.max(0, p - 100);
  const X = q => 34 + q * 0.64, Y = p => 206 - (p - 100) * 0.46;
  const yen = n => n.toLocaleString('ja-JP');
  const getB = () => { try { return +localStorage.getItem(KEY) || 0; } catch (e) { return 0; } };
  // ミッション：[種類, 問い, 選択肢, 正解, その値段, 説明]
  const MS = [
    ['find', '行列も、売れ残りも出ない値段に合わせよう。', null, null, EQ, '300 円で、買いたい数とつくれる数が、どちらも 200 カップでそろいます。これが「均衡価格」。値段が、行列と売れ残りを両方なくすところまで動いた点です。'],
    ['quiz', '生徒会が「高すぎる！ みんなが買えるように 200 円まで」と決めました。買いたいのに買えない人は、何人？', ['0 人（みんな買える）', '100 人', '200 人', '300 人'], 2, 200, '200 円だと買いたい人は 300 人にふえるのに、その値段でつくれるのは 100 カップだけ。200 人が行列のまま買えません。安く決めると、かえって「買えない人」が出ます。'],
    ['quiz', '今度は「もっともうけたい」と、400 円に決めました。どうなる？', ['行列ができる', '売れ残りが出る', 'ちょうど売り切れる'], 1, 400, '400 円なら 300 カップつくれますが、買いたい人は 100 人だけ。200 カップが売れ残ります。高く決めると、つくったのにむだになる品物が出ます。']
  ];
  let st = null;
  const svg = () => `<svg class="ks-g" viewBox="0 0 300 236" role="img" aria-label="値段と、買いたい数・つくれる数のグラフ">
    <path class="ks-ax" d="M34 14 V206 H292" />
    <text x="38" y="12" class="ks-axl">値段</text><text x="290" y="230" class="ks-axl" text-anchor="end">カップの数</text>
    <line class="ks-eq" x1="34" x2="292" y1="${Y(EQ)}" y2="${Y(EQ)}" /><text class="ks-eql" x="36" y="${Y(EQ) - 4}">300 円</text>
    <line class="ks-dl" x1="${X(400)}" y1="${Y(100)}" x2="${X(0)}" y2="${Y(500)}" /><text class="ks-dt" x="${X(62)}" y="${Y(500) + 2}">買いたい数</text>
    <line class="ks-sl" x1="${X(0)}" y1="${Y(100)}" x2="${X(400)}" y2="${Y(500)}" /><text class="ks-st" x="292" y="84" text-anchor="end">つくれる数</text>
    <g data-k="pl"><line class="ks-gap" data-k="gap" /><line class="ks-pl" x1="34" x2="292" data-k="pline" /><circle class="ks-dd" r="5" data-k="dd" /><circle class="ks-sd" r="5" data-k="sd" /><text class="ks-pt" x="290" text-anchor="end" data-k="ptx"></text></g>
  </svg>`;
  const intro = () => {
    const b = getB();
    box.innerHTML = `<div class="ks-intro">
      <div class="ks-stall" aria-hidden="true"><span class="ks-roof"></span><b>からあげ</b><span class="ks-q"><i></i><i></i><i></i><i></i><i></i></span></div>
      <div><p class="ks-kicker">つまみ 1 つで、行列と売れ残り</p><h3 class="ks-h">値段を決めてしまうと？</h3>
      <p class="ks-p">文化祭のからあげ屋さん（数字はたとえ）。値段を安くすると<b>買いたい人</b>がふえ、高くすると<b>つくれる数</b>（材料や手間をかけられる数）がふえます。ふつうは、この 2 つがそろうところで値段が落ち着きます。では、だれかが値段を「決めてしまう」と？ つまみを動かして、行列と売れ残りを見てみよう。</p>
      <p class="ks-best">${b ? `ミッション <b>${b}</b> / 3 クリア` : 'はじめての実験'}</p>
      <button type="button" class="ks-go" data-a="start">屋台をひらく</button></div></div>`;
  };
  const start = () => {
    st = { m: 0, ok: 0, p: 200, done: false, lock: false };
    box.innerHTML = `<div class="ks-play">
      <div class="ks-mission" data-k="mis"></div>
      <div class="ks-main">
        <div class="ks-gw">${svg()}<label class="ks-slide"><span>値段を決める</span><input type="range" min="100" max="500" step="20" value="200" data-k="rng" /><span class="ks-ends"><small>100 円</small><small>500 円</small></span></label></div>
        <div class="ks-scene">
          <div class="ks-shop"><span class="ks-roof"></span><b>からあげ</b><span class="ks-price"><em data-k="pv"></em> 円</span><span class="ks-left" data-k="left" aria-hidden="true"></span></div>
          <div class="ks-line" data-k="line" aria-hidden="true"></div><p class="ks-key">黒は買えた人、赤わくは買えない人（1 つ ＝ 20 人）。青い箱は売れ残り（1 つ ＝ 20 カップ）。</p>
          <dl class="ks-stats"><div><dt>買いたい人</dt><dd data-k="vd"></dd></div><div><dt>つくれる数</dt><dd data-k="vs"></dd></div><div><dt>売れた数</dt><dd data-k="vq"></dd></div><div><dt>売上</dt><dd data-k="vr"></dd></div></dl>
          <p class="ks-state" data-k="state" aria-live="polite"></p>
        </div>
      </div>
      <div class="ks-ans" data-k="ans"></div>
      <p class="ks-fb" data-k="fb"></p>
      <button type="button" class="ks-go ks-next" data-a="next" hidden>次のミッション</button></div>`;
    mission(); draw();
  };
  const q = s => box.querySelector(`[data-k="${s}"]`);
  const draw = () => {
    const p = st.p, d = D(p), s = S(p), sold = Math.min(d, s);
    q('pv').textContent = p;
    const y = Y(p);
    q('pline').setAttribute('y1', y); q('pline').setAttribute('y2', y);
    q('dd').setAttribute('cx', X(d)); q('dd').setAttribute('cy', y);
    q('sd').setAttribute('cx', X(s)); q('sd').setAttribute('cy', y);
    const gap = q('gap'); gap.setAttribute('x1', X(Math.min(d, s))); gap.setAttribute('x2', X(Math.max(d, s))); gap.setAttribute('y1', y); gap.setAttribute('y2', y);
    gap.setAttribute('class', 'ks-gap ' + (d > s ? 'is-short' : d < s ? 'is-over' : ''));
    q('ptx').setAttribute('y', y - 6); q('ptx').textContent = `${p} 円`;
    q('vd').textContent = `${d} 人`; q('vs').textContent = `${s} カップ`; q('vq').textContent = `${sold} カップ`; q('vr').textContent = `${yen(p * sold)} 円`;
    // 行列：1 つの印 ＝ 20 人
    const nd = Math.round(d / ICON), ns = Math.round(sold / ICON);
    q('line').innerHTML = Array.from({ length: nd }, (_, i) => `<i class="${i < ns ? 'is-got' : 'is-no'}" style="--i:${i}"></i>`).join('');
    const nl = Math.round((s - sold) / ICON);
    q('left').innerHTML = Array.from({ length: nl }, (_, i) => `<i style="--i:${i}"></i>`).join('');
    const stt = q('state');
    if (d > s) { stt.className = 'ks-state is-short'; stt.innerHTML = `<b>行列 ${d - s} 人</b>安すぎて、つくる数が追いつかない`; }
    else if (d < s) { stt.className = 'ks-state is-over'; stt.innerHTML = `<b>売れ残り ${s - d} カップ</b>高すぎて、買う人が足りない`; }
    else { stt.className = 'ks-state is-eq'; stt.innerHTML = `<b>ぴったり</b>行列も、売れ残りもない`; }
    if (st.m === 0 && !st.done && p === EQ) clear(true);
  };
  const mission = () => {
    const m = MS[st.m];
    st.done = false; st.lock = false;
    q('mis').innerHTML = `<span class="ks-mno">ミッション ${st.m + 1} / 3</span><b>${m[1]}</b>`;
    q('mis').classList.remove('is-in'); void q('mis').offsetWidth; q('mis').classList.add('is-in');
    q('fb').className = 'ks-fb'; q('fb').innerHTML = m[0] === 'find' ? 'つまみを左右に動かしてみよう。' : '';
    box.querySelector('[data-a="next"]').hidden = true;
    q('ans').innerHTML = m[2] ? m[2].map((t, k) => `<button type="button" data-o="${k}">${t}</button>`).join('') : '';
    q('rng').disabled = m[0] !== 'find';
    if (m[0] !== 'find') { st.p = 300; q('rng').value = 300; draw(); }
  };
  const clear = ok => {
    const m = MS[st.m];
    st.done = true; if (ok) st.ok++;
    if (m[0] !== 'find') { st.p = m[4]; q('rng').value = m[4]; draw(); }
    q('fb').className = 'ks-fb ' + (ok ? 'is-ok' : 'is-ng');
    q('fb').innerHTML = `<b>${ok ? (m[0] === 'find' ? 'みつけた！' : '正解') : '答えは、つまみの動きで見てみよう'}</b>${m[5]}`;
    const nx = box.querySelector('[data-a="next"]'); nx.hidden = false; nx.textContent = st.m + 1 < MS.length ? '次のミッション' : '結果を見る';
    q('rng').disabled = false;
  };
  const TITLE = [[3, '値段の名探偵', '極'], [2, '市場が見える人', '良'], [1, '屋台の見習い', '見'], [0, 'これから覚えよう', '初']];
  const finish = () => {
    const s = st; st = null;
    const prev = getB(), best = s.ok > prev;
    try { if (best) localStorage.setItem(KEY, String(s.ok)); } catch (e) {}
    const ti = TITLE.findIndex(x => s.ok >= x[0]);
    box.innerHTML = `<div class="ks-end">
      <span class="ks-eseal" aria-hidden="true">${TITLE[ti][2]}</span>
      <p class="ks-big"><b>${s.ok}</b> / 3 クリア</p>
      <p class="ks-title">${TITLE[ti][1]}${best ? '<em>自己ベスト更新</em>' : prev ? `<small>自己ベスト ${prev} / 3</small>` : ''}</p>
      <div class="ks-three">
        <div class="is-short"><p>安く決める（上限）</p><b>行列ができる</b><small>買いたい人がふえ、つくれる数がへる。買えない人が出る</small></div>
        <div class="is-eq"><p>決めない</p><b>そろう</b><small>行列と売れ残りに押されて、値段が均衡価格へ動く</small></div>
        <div class="is-over"><p>高く決める（下限）</p><b>売れ残る</b><small>つくる数はふえるのに、買う人がへる</small></div>
      </div>
      <div class="ks-sum"><p><b>じっさいには</b>値段に上限や下限を決めるルールは、世の中にもあります。生活に欠かせない物を手に入れやすくしたい、つくる人や働く人の収入を守りたい、など目的があって決められます。ただ、決めた値段が均衡価格から遠いと、行列や売れ残りが起きやすくなります。よい点と困る点の両方を考えることが大切です。<a href="glossary.html#equilibrium">均衡価格（用語辞典）</a></p></div>
      <button type="button" class="ks-go" data-a="start">もう一度、屋台をひらく</button></div>`;
    window.AZAKEI_TALK && window.AZAKEI_TALK(box.querySelector('.ks-end'), 'kisei', ti, TITLE.length);
  };
  box.addEventListener('input', e => { if (e.target.matches('[data-k="rng"]') && st) { st.p = +e.target.value; draw(); } });
  box.addEventListener('click', e => {
    const o = e.target.closest('[data-o]');
    if (o && st && !st.done) { const m = MS[st.m], k = +o.dataset.o; box.querySelectorAll('[data-o]').forEach((b, j) => { b.disabled = true; if (j === m[3]) b.classList.add('is-ok'); else if (j === k) b.classList.add('is-ng'); }); clear(k === m[3]); return; }
    const a = e.target.closest('[data-a]'); if (!a) return;
    if (a.dataset.a === 'start') start();
    else if (a.dataset.a === 'next' && st) { st.m++; if (st.m >= MS.length) finish(); else mission(); }
  });
  intro();
})();
