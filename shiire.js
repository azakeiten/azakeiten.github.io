/* ================================================================
   shiire.js — あそび場：おにぎり、何個仕入れる？（需要の予測・在庫・食品ロス・近づいてから読みこむ）
   ・お店のおにぎりを、月曜から日曜まで 1 日ずつ仕入れる。天気やできごとのヒントから、売れる数を予想する
   ・「予想の山」：その日に売れそうな数のちらばり（正規分布）を棒で見せ、仕入れる数の線から右が「売り切れ」の確率
   ・1 個 150 円で売り、仕入れは 90 円（どちらもたとえ）。売れ残りは捨てる（1 個 90 円の損）
     足りないと、1 個 60 円のもうけをのがす → 平均より少しだけ少なめが、平均では得になる
   ・その日の客の数は、山にそってランダムに決まる。結果は、売れた数・売れ残り（廃棄）・買えなかった人
   ・自己ベストは「とれたもうけ ÷ ぴったり仕入れたときのもうけ」（azakei_shiire・%）。見た目は shiire.css
   ================================================================ */
(function () {
  const box = document.querySelector('[data-shiire]');
  if (!box || box.dataset.ready) return;
  box.dataset.ready = '1';
  if (!document.querySelector('link[href^="shiire.css"]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'shiire.css?v=' + ((document.currentScript && document.currentScript.src.split('v=')[1]) || '1'); document.head.appendChild(l); }
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const KEY = 'azakei_shiire', PRICE = 150, COST = 90, MAXQ = 160;
  // [曜日, 天気の印, ヒント, 平均, ちらばり]
  const DAYS = [
    ['月', '晴', '晴れ。いつもどおりの月曜日', 60, 10],
    ['火', '雨', '朝から雨。外を歩く人が少なそう', 40, 8],
    ['水', '晴', '晴れ。近くの小学校が遠足の日', 85, 12],
    ['木', '曇', 'くもり。とくに何もない日', 55, 10],
    ['金', '晴', '晴れ。近くの会社の給料日のあと', 70, 12],
    ['土', '？', '天気予報が「雨か晴れか、わからない」', 60, 20],
    ['日', '晴', '晴れ。近くの川原で花火大会がある', 100, 18]
  ];
  const getB = () => { try { return +localStorage.getItem(KEY) || 0; } catch (e) { return 0; } };
  const pdf = (x, m, s) => Math.exp(-((x - m) ** 2) / (2 * s * s));
  const cdf = (x, m, s) => { const z = (x - m) / (s * Math.SQRT2), t = 1 / (1 + .3275911 * Math.abs(z)); const e = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - .284496736) * t + .254829592) * t * Math.exp(-z * z); return .5 * (1 + (z >= 0 ? e : -e)); };
  const randn = () => { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
  const yen = n => `${n < 0 ? '−' : ''}${Math.abs(n).toLocaleString('ja-JP')} 円`;
  let st = null;
  const intro = () => {
    const b = getB();
    box.innerHTML = `<div class="og-intro">
      <div class="og-shelf is-demo" aria-hidden="true">${Array.from({ length: 12 }, (_, i) => `<i style="--i:${i}"></i>`).join('')}</div>
      <div><p class="og-kicker">7 日間の仕入れ係</p><h3 class="og-h">おにぎり、何個仕入れる？</h3>
      <p class="og-p">お店のおにぎりは、1 個 150 円で売れて、仕入れは 90 円（どちらもたとえ）。少なすぎると売り切れて、お客さんががっかり。多すぎると売れ残りを捨てることに（<b>食品ロス</b>）。天気やできごとのヒントと「予想の山」を見て、月曜から日曜まで、毎朝の仕入れ数を決めよう。</p>
      <p class="og-best">${b ? `自己ベスト <b>${b}</b>%（ぴったり仕入れたときのもうけに対して）` : 'はじめての仕入れ'}</p>
      <button type="button" class="og-go" data-a="start">月曜の朝へ</button></div></div>`;
  };
  const start = () => { st = { d: 0, log: [], q: 60, lock: false }; day(); };
  const q = s => box.querySelector(`[data-k="${s}"]`);
  const hill = (m, s) => {
    const lo = Math.max(0, Math.floor((m - 3 * s) / 5) * 5), hi = Math.min(MAXQ, Math.ceil((m + 3 * s) / 5) * 5), bins = [];
    for (let x = lo; x < hi; x += 5) bins.push([x, pdf(x + 2.5, m, s)]);
    const mx = Math.max(...bins.map(b => b[1]));
    return { lo, hi, bins: bins.map(([x, p]) => [x, p / mx]) };
  };
  const day = () => {
    const D = DAYS[st.d], h = hill(D[3], D[4]);
    st.h = h; st.lock = false; st.q = Math.round(D[3] / 5) * 5;
    const total = st.log.reduce((a, r) => a + r.profit, 0);
    box.innerHTML = `<div class="og-play">
      <div class="og-week">${DAYS.map((x, i) => `<span class="${i < st.d ? (st.log[i].left > 0 && st.log[i].miss > 0 ? '' : st.log[i].left > 0 ? 'is-left' : st.log[i].miss > 0 ? 'is-miss' : 'is-just') : i === st.d ? 'is-now' : ''}">${x[0]}</span>`).join('')}<b>もうけ ${yen(total)}</b></div>
      <div class="og-day"><span class="og-wx">${D[1]}</span><div><p class="og-dn">${D[0]}曜日の朝</p><p class="og-hint">${D[2]}</p></div></div>
      <div class="og-hill" data-k="hill"><p class="og-hl">予想の山（この日に買いに来そうな人数のちらばり）</p>
        <div class="og-bars" style="--lo:${h.lo};--hi:${h.hi}">${h.bins.map(([x, p]) => `<i data-x="${x}" style="--p:${p.toFixed(3)}"></i>`).join('')}<span class="og-qline" data-k="ql"><em data-k="qv"></em></span></div>
        <div class="og-ax"><span>${h.lo} 人</span><span>${h.hi} 人</span></div>
        <p class="og-risk" data-k="risk"></p></div>
      <div class="og-ctl"><button type="button" data-a="minus" aria-label="5 個へらす">−</button><label><span>仕入れる数</span><input type="range" min="0" max="${MAXQ}" step="5" value="${st.q}" data-k="rng" /></label><button type="button" data-a="plus" aria-label="5 個ふやす">＋</button><output data-k="out"></output></div>
      <button type="button" class="og-go" data-a="order">この数で仕入れる</button>
      <div class="og-res" data-k="res" hidden></div></div>`;
    upd();
  };
  const upd = () => {
    const D = DAYS[st.d], h = st.h, Q = st.q;
    q('out').innerHTML = `<b>${Q}</b> 個`;
    const pos = Math.min(1, Math.max(0, (Q - h.lo) / (h.hi - h.lo)));
    q('ql').style.left = `${(pos * 100).toFixed(2)}%`; q('qv').textContent = Q;
    box.querySelectorAll('.og-bars i').forEach(b => b.classList.toggle('is-over', +b.dataset.x >= Q));
    const pOut = 1 - cdf(Q + .5, D[3], D[4]);
    q('risk').innerHTML = `売り切れる見こみ <b class="is-out">約 ${Math.round(pOut * 100)}%</b>　売れ残る見こみ <b class="is-left">約 ${Math.round((1 - pOut) * 100)}%</b>`;
  };
  const order = () => {
    if (st.lock) return; st.lock = true;
    const D = DAYS[st.d], Q = st.q;
    const dem = Math.max(0, Math.round(D[3] + D[4] * randn()));
    const sold = Math.min(Q, dem), left = Q - sold, miss = dem - sold, profit = sold * PRICE - Q * COST, best = dem * (PRICE - COST);
    st.log.push({ Q, dem, sold, left, miss, profit, best });
    box.querySelectorAll('[data-a="minus"],[data-a="plus"],[data-k="rng"],[data-a="order"]').forEach(b => { b.disabled = true; });
    const res = q('res'); res.hidden = false;
    const n = Math.min(40, Math.max(Q, dem)), unit = Math.max(1, Math.ceil(Math.max(Q, dem) / 40));
    res.innerHTML = `<p class="og-rh">${D[0]}曜日、買いに来たのは <b>${dem} 人</b></p>
      <div class="og-scene"><div class="og-shelf" data-k="shelf">${Array.from({ length: Math.ceil(Q / unit) }, (_, i) => `<i style="--i:${i}"></i>`).join('')}</div>
      <div class="og-crowd" data-k="crowd">${Array.from({ length: Math.ceil(dem / unit) }, (_, i) => `<i style="--i:${i}"></i>`).join('')}</div></div>
      <p class="og-unit">1 つの印 ＝ ${unit} 個（人）</p>
      <dl class="og-sum"><div><dt>売れた</dt><dd>${sold} 個</dd></div><div class="${left ? 'is-left' : ''}"><dt>売れ残り（廃棄）</dt><dd>${left} 個</dd></div><div class="${miss ? 'is-miss' : ''}"><dt>買えなかった人</dt><dd>${miss} 人</dd></div><div><dt>この日のもうけ</dt><dd>${yen(profit)}</dd></div></dl>
      <p class="og-say">${left === 0 && miss === 0 ? 'ぴったり！ 売れ残りも、売り切れもなし。' : left > miss ? `${left} 個が売れ残り。${left * COST} 円分を捨てることに。` : `${miss} 人が買えなかった。${miss * (PRICE - COST)} 円のもうけをのがした。`}ぴったり仕入れていれば、もうけは ${yen(best)}。</p>
      <button type="button" class="og-go" data-a="next">${st.d < 6 ? '次の日の朝へ' : '1 週間のまとめ'}</button>`;
    // 棚のおにぎりが、お客さんの数だけ順に消える
    const shelf = [...res.querySelectorAll('.og-shelf i')], crowd = [...res.querySelectorAll('.og-crowd i')], k = Math.ceil(sold / unit);
    shelf.forEach((el, i) => { if (i < k) el.style.setProperty('--d', `${reduce ? 0 : 300 + i * 40}ms`), el.classList.add('is-sold'); else el.classList.add('is-waste'); });
    crowd.forEach((el, i) => { if (i >= k) el.classList.add('is-sad'); });
    res.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
  };
  const TITLE = [[92, '仕入れの名人', '極'], [80, 'たよれる仕入れ係', '良'], [60, '仕入れの見習い', '見'], [-1e9, 'これから覚えよう', '初']];
  const finish = () => {
    const L = st.log; st = null;
    const P = L.reduce((a, r) => a + r.profit, 0), B = L.reduce((a, r) => a + r.best, 0), W = L.reduce((a, r) => a + r.left, 0), M = L.reduce((a, r) => a + r.miss, 0);
    const rate = B > 0 ? Math.round(P / B * 100) : 0, prev = getB(), best = rate > prev;
    try { if (best) localStorage.setItem(KEY, String(Math.max(0, rate))); } catch (e) {}
    const ti = TITLE.findIndex(x => rate >= x[0]);
    const mx = Math.max(...L.map(r => Math.max(r.Q, r.dem)));
    box.innerHTML = `<div class="og-end">
      <span class="og-eseal" aria-hidden="true">${TITLE[ti][2]}</span>
      <p class="og-big"><b>${rate}</b>%<small>1 週間のもうけ ${yen(P)} ／ ぴったりなら ${yen(B)}</small></p>
      <p class="og-title">${TITLE[ti][1]}${best ? '<em>自己ベスト更新</em>' : prev ? `<small>自己ベスト ${prev}%</small>` : ''}</p>
      <div class="og-chart" aria-label="曜日ごとの、仕入れた数と、買いに来た人数">${L.map((r, i) => `<div><span class="og-cq" style="--h:${(r.Q / mx * 100).toFixed(1)}%" title="仕入れ ${r.Q}"></span><span class="og-cd" style="--h:${(r.dem / mx * 100).toFixed(1)}%" title="来た人 ${r.dem}"></span><small>${DAYS[i][0]}</small></div>`).join('')}</div>
      <p class="og-leg"><i class="is-q"></i>仕入れた数 <i class="is-d"></i>買いに来た人数</p>
      <dl class="og-sum"><div class="is-left"><dt>捨てたおにぎり</dt><dd>${W} 個</dd></div><div class="is-miss"><dt>買えなかった人</dt><dd>${M} 人</dd></div></dl>
      <div class="og-tips">
        <div><p>損の大きさがちがう</p><small>売れ残りは 1 個 90 円の損。売り切れは 1 個 60 円のもうけをのがす。この例では、売れ残りのほうが痛いので、山のまん中より少し少なめが、平均では得になります。</small></div>
        <div><p>ちらばりが大きい日は</p><small>土曜日のように予想があいまいな日は、どちらにも大きく外れやすい。お店では、天気や行事、去年の記録などを集めて、山をせまくしようとしています。</small></div>
        <div><p>食品ロスをへらす</p><small>売れ残りそうなときの値引き、予約販売、仕入れを細かく分ける工夫などで、捨てる量をへらすお店もあります。</small></div>
      </div>
      <div class="og-sumtext"><p>未来は、ぴったりには当てられません。だから「どのくらいの確率で、どのくらい外れるか」を考えて決めます。<a href="glossary.html#expected-value">期待値</a>・<a href="glossary.html#food-loss">食品ロス</a>（用語辞典）</p></div>
      <button type="button" class="og-go" data-a="start">もう一度、月曜の朝へ</button></div>`;
    window.AZAKEI_TALK && window.AZAKEI_TALK(box.querySelector('.og-end'), 'shiire', ti, TITLE.length);
  };
  box.addEventListener('input', e => { if (e.target.matches('[data-k="rng"]') && st) { st.q = +e.target.value; upd(); } });
  box.addEventListener('click', e => {
    const a = e.target.closest('[data-a]'); if (!a || a.disabled) return;
    const v = a.dataset.a;
    if (v === 'start') start();
    else if (!st) return;
    else if (v === 'minus' || v === 'plus') { st.q = Math.min(MAXQ, Math.max(0, st.q + (v === 'plus' ? 5 : -5))); q('rng').value = st.q; upd(); }
    else if (v === 'order') order();
    else if (v === 'next' && st.lock) { st.d++; if (st.d >= DAYS.length) finish(); else { day(); box.scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' }); } }
  });
  intro();
})();
