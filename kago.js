/* ================================================================
   kago.js — 経済ラボ：わたしの物価のものさし（消費者物価指数・ウエイト・近づいてから読みこむ）
   ・1 年で、8 つの品目の値段が変わった（変わり方はたとえ）。物価の上がり方は「買い物かご」の中身の割合（ウエイト）で平均する
   ・「ある家族のかご」（割合はたとえ）と、自分でつくる「わたしのかご」をくらべる
   ・かごの中身は −／＋ で 0〜50 を 5 ずつ。合計に対する割合に直して計算（合計を 100 に合わせなくてよい）
   ・3 つのミッション。クリアの数が自己ベスト（azakei_kago・/ 3）。見た目は kago.css
   ================================================================ */
(function () {
  const box = document.querySelector('[data-kago]');
  if (!box || box.dataset.ready) return;
  box.dataset.ready = '1';
  if (!document.querySelector('link[href^="kago.css"]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'kago.css?v=' + ((document.currentScript && document.currentScript.src.split('v=')[1]) || '1'); document.head.appendChild(l); }
  const KEY = 'azakei_kago';
  // 品目：[印, 名前, 1 年の値段の変わり方 %, ある家族の割合, 色]
  const ITEMS = [
    ['食', '食べもの', 6, 30, '#c8642c'], ['店', '外食', 4, 6, '#d98a3a'], ['電', '電気・ガス', 10, 10, '#c2412e'], ['車', '交通', 1, 14, '#3567a0'],
    ['携', 'スマホ代', -3, 6, '#2f7a92'], ['服', '服', 2, 5, '#7b5fb0'], ['本', '文具・本', 3, 4, '#2f7a52'], ['遊', '遊び・その他', 0, 25, '#8a8f99']
  ];
  const FAM = ITEMS.map(x => x[3]);
  const rate = w => { const t = w.reduce((a, b) => a + b, 0); return t ? ITEMS.reduce((a, x, i) => a + x[2] * w[i], 0) / t : 0; };
  const getB = () => { try { return +localStorage.getItem(KEY) || 0; } catch (e) { return 0; } };
  const MS = [
    ['quiz', 'まず、「ある家族のかご」の物価は、1 年で何 % 上がった？ 品目の上がり方と、かごの割合を見て予想しよう。', ['約 1%', '約 3%', '約 6%', '約 10%'], 1],
    ['hot', '冬が寒い地方の、電気やガスをたくさん使う家のかごをつくってみよう。物価の上がり方を 5% 以上にできる？'],
    ['cool', '今度は、上がり方が 1% より小さくなる「わたしのかご」をつくってみよう。何を多く買う人だと、そうなる？']
  ];
  let st = null;
  const intro = () => {
    const b = getB();
    box.innerHTML = `<div class="kg-intro">
      <div class="kg-basket" aria-hidden="true"><span class="kg-handle"></span><div class="kg-in">${ITEMS.map((x, i) => `<i style="--c:${x[4]};--d:${i * 80}ms">${x[0]}</i>`).join('')}</div></div>
      <div><p class="kg-kicker">同じ物価でも、感じ方がちがう</p><h3 class="kg-h">わたしの物価のものさし</h3>
      <p class="kg-p">ニュースの「物価が 3% 上がった」は、いろいろな品目の値段の上がり方を、<b>買い物かごの中身の割合（ウエイト）</b>で平均したもの（<b>消費者物価指数</b>）です。でも、何をたくさん買うかは人それぞれ。8 つの品目の値段が変わった 1 年（変わり方も割合もたとえ）で、自分のかごの物価の上がり方を計ってみよう。</p>
      <p class="kg-best">${b ? `ミッション <b>${b}</b> / 3 クリア` : 'はじめての実験'}</p>
      <button type="button" class="kg-go" data-a="start">かごを見る</button></div></div>`;
  };
  const start = () => {
    st = { m: 0, ok: 0, w: [...FAM], done: false };
    box.innerHTML = `<div class="kg-play">
      <div class="kg-mission" data-k="mis"></div>
      <div class="kg-meters">
        <div class="kg-meter is-fam"><p>ある家族のかご</p><div class="kg-tube"><i style="--v:${(rate(FAM) / 12 * 100).toFixed(1)}%"></i></div><b>${rate(FAM).toFixed(1)}%</b></div>
        <div class="kg-meter is-me"><p data-k="mel">わたしのかご</p><div class="kg-tube"><i data-k="mt"></i></div><b data-k="mv"></b></div>
      </div>
      <div class="kg-rows" data-k="rows">${ITEMS.map((x, i) => `<div class="kg-row" style="--c:${x[4]}"><span class="kg-s">${x[0]}</span><span class="kg-n"><b>${x[1]}</b><small class="${x[2] > 0 ? 'is-up' : x[2] < 0 ? 'is-down' : ''}">${x[2] > 0 ? '＋' : x[2] < 0 ? '−' : '±'}${Math.abs(x[2])}%</small></span>
        <span class="kg-bar"><i data-w="${i}"></i></span><span class="kg-pct" data-p="${i}"></span>
        <span class="kg-step"><button type="button" data-d="-5" data-i="${i}" aria-label="${x[1]}をへらす">−</button><button type="button" data-d="5" data-i="${i}" aria-label="${x[1]}をふやす">＋</button></span></div>`).join('')}</div>
      <div class="kg-tools"><button type="button" data-a="fam">家族のかごにもどす</button><small>割合は、8 つの合計に対する大きさ（合計は 100 でなくてよい）</small></div>
      <div class="kg-ans" data-k="ans"></div>
      <p class="kg-fb" data-k="fb" aria-live="polite"></p>
      <button type="button" class="kg-go kg-next" data-a="next" hidden>次のミッション</button></div>`;
    mission(); draw();
  };
  const q = s => box.querySelector(`[data-k="${s}"]`);
  const draw = () => {
    const w = st.w, t = w.reduce((a, b) => a + b, 0) || 1, r = rate(w);
    ITEMS.forEach((x, i) => { box.querySelector(`[data-w="${i}"]`).style.width = `${(w[i] / t * 100).toFixed(1)}%`; box.querySelector(`[data-p="${i}"]`).textContent = `${Math.round(w[i] / t * 100)}%`; });
    q('mt').style.setProperty('--v', `${Math.max(0, Math.min(100, r / 12 * 100)).toFixed(1)}%`);
    q('mv').textContent = `${r.toFixed(1)}%`;
    q('mv').className = r >= rate(FAM) + .05 ? 'is-hot' : r <= rate(FAM) - .05 ? 'is-cool' : '';
    const m = MS[st.m];
    if (!st.done && m[0] === 'hot' && r >= 5) clear(true, `${r.toFixed(1)}%！ 同じ 1 年でも、電気・ガスの割合が大きい家ほど、物価の上がり方を強く感じます。電気・ガス代が 10% 上がった影響を、まともに受けるからです。`);
    if (!st.done && m[0] === 'cool' && r < 1) clear(true, `${r.toFixed(1)}%。スマホ代や遊びの割合が大きく、食べものや電気・ガスが少ないかごだと、物価の上がり方は小さく感じます。ニュースの物価の数字は「ある平均のかご」のもので、自分の感じ方とちがうことがあるのです。`);
  };
  const mission = () => {
    const m = MS[st.m];
    st.done = false;
    q('mis').innerHTML = `<span class="kg-mno">ミッション ${st.m + 1} / 3</span><b>${m[1]}</b>`;
    q('mis').classList.remove('is-in'); void q('mis').offsetWidth; q('mis').classList.add('is-in');
    q('ans').innerHTML = m[2] ? m[2].map((t, k) => `<button type="button" data-o="${k}">${t}</button>`).join('') : '';
    q('mel').textContent = m[0] === 'quiz' ? 'わたしのかご（いまは家族と同じ）' : 'わたしのかご';
    box.classList.toggle('kg-lockrows', m[0] === 'quiz');
    q('fb').className = 'kg-fb'; q('fb').innerHTML = m[0] === 'quiz' ? '' : '−／＋で、かごの中身を変えてみよう。';
    box.querySelector('[data-a="next"]').hidden = true;
  };
  const clear = (ok, text) => {
    st.done = true; if (ok) st.ok++;
    q('fb').className = 'kg-fb ' + (ok ? 'is-ok' : 'is-ng');
    q('fb').innerHTML = `<b>${ok ? 'クリア！' : 'ざんねん'}</b>${text}`;
    box.classList.remove('kg-lockrows');
    const nx = box.querySelector('[data-a="next"]'); nx.hidden = false; nx.textContent = st.m + 1 < MS.length ? '次のミッション' : '結果を見る';
  };
  const TITLE = [[3, '物価を計る名人', '極'], [2, 'ものさしが使える人', '良'], [1, 'かごの見習い', '見'], [0, 'これから覚えよう', '初']];
  const finish = () => {
    const s = st; st = null;
    const prev = getB(), best = s.ok > prev;
    try { if (best) localStorage.setItem(KEY, String(s.ok)); } catch (e) {}
    const ti = TITLE.findIndex(x => s.ok >= x[0]);
    box.classList.remove('kg-lockrows');
    box.innerHTML = `<div class="kg-end">
      <span class="kg-eseal" aria-hidden="true">${TITLE[ti][2]}</span>
      <p class="kg-big"><b>${s.ok}</b> / 3 クリア</p>
      <p class="kg-title">${TITLE[ti][1]}${best ? '<em>自己ベスト更新</em>' : prev ? `<small>自己ベスト ${prev} / 3</small>` : ''}</p>
      <div class="kg-three">
        <div><p>物価は「かご」で平均する</p><small>ひとつひとつの値段の上がり方を、よく買う品目ほど大きく数えて平均する。これが消費者物価指数の考え方</small></div>
        <div><p>かごは、人によってちがう</p><small>電気・ガスをたくさん使う家、外食が多い人、スマホ代が大きい人。同じ 1 年でも、感じる物価の上がり方はちがう</small></div>
        <div><p>ニュースの数字の読み方</p><small>「物価 3%」は、ある平均のかごの話。自分のくらしでは、もっと高く（低く）感じることもある</small></div>
      </div>
      <div class="kg-sum"><p><b>じっさいの物価指数では</b>国が、たくさんの家の買い物の記録をもとに、数百の品目とその割合を決めて、毎月計算しています。割合は、くらしの変化に合わせて、ときどき見直されます。<a href="glossary.html#cpi">消費者物価指数（用語辞典）</a>・<a href="sim.html#infl">インフレのタイムマシン</a></p></div>
      <button type="button" class="kg-go" data-a="start">もう一度、かごを見る</button></div>`;
    window.AZAKEI_TALK && window.AZAKEI_TALK(box.querySelector('.kg-end'), 'kago', ti, TITLE.length);
  };
  box.addEventListener('click', e => {
    const d = e.target.closest('[data-d]');
    if (d && st) { if (box.classList.contains('kg-lockrows')) return; const i = +d.dataset.i; st.w[i] = Math.max(0, Math.min(50, st.w[i] + +d.dataset.d)); draw(); return; }
    const o = e.target.closest('[data-o]');
    if (o && st && !st.done) { const m = MS[st.m], k = +o.dataset.o; box.querySelectorAll('[data-o]').forEach((b, j) => { b.disabled = true; if (j === m[3]) b.classList.add('is-ok'); else if (j === k) b.classList.add('is-ng'); }); clear(k === m[3], `答えは約 ${rate(FAM).toFixed(1)}%。電気・ガスの 10% は大きいけれど、かごの 1 割だけ。いちばん割合の大きい食べもの（3 割）の 6% が、平均を強く引っぱります。スマホ代の値下がりは、少しだけ平均を下げます。`); return; }
    const a = e.target.closest('[data-a]'); if (!a || !st && a.dataset.a !== 'start') return;
    if (a.dataset.a === 'start') start();
    else if (a.dataset.a === 'fam') { st.w = [...FAM]; draw(); }
    else if (a.dataset.a === 'next' && st.done) { st.m++; if (st.m >= MS.length) finish(); else { mission(); draw(); } }
  });
  intro();
})();
