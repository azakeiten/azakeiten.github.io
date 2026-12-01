/* ================================================================
   muryo.js — 経済ラボ：無料アプリは、どうもうける？（フリーミアム・広告モデル・近づいてから読みこむ・数字はたとえ）
   ・利用者 1 万人の無料アプリ。決めるのは 3 つ：広告の量（0〜5）、無料でできる範囲（広い／ふつう／せまい）、有料プランの値段（300／500／1,000 円）
   ・利用者 ＝ 1 万人 ×（1 − 0.08 × 広告 − 範囲のへり方：広い 0・ふつう 0.05・せまい 0.15）
   ・有料プランに入る人 ＝ 利用者 × 入る割合（広い 1%・ふつう 3%・せまい 6%）× 値段の倍率（300 円 1.6・500 円 1・1,000 円 0.45）
   ・1 か月の売上 ＝ 利用者 × 広告 × 10 円 ＋ 有料プランの人 × 値段
   ・3 つのミッション。クリアの数が自己ベスト（azakei_muryo・/ 3）。見た目は muryo.css
   ================================================================ */
(function () {
  const box = document.querySelector('[data-muryo]');
  if (!box || box.dataset.ready) return;
  box.dataset.ready = '1';
  if (!document.querySelector('link[href^="muryo.css"]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'muryo.css?v=' + ((document.currentScript && document.currentScript.src.split('v=')[1]) || '1'); document.head.appendChild(l); }
  const KEY = 'azakei_muryo', BASE = 10000, AD = 10;
  const RANGE = { wide: ['広い', 0, .01, 'ほとんど無料で使える'], mid: ['ふつう', .05, .03, '大事な機能は有料'], narrow: ['せまい', .15, .06, '無料はお試しだけ'] };
  const PRICE = { 300: 1.6, 500: 1, 1000: .45 };
  const calc = s => { const r = RANGE[s.range], U = Math.floor(BASE * (1 - .08 * s.ads - r[1])), pay = Math.floor(U * r[2] * PRICE[s.price]), ad = U * s.ads * AD, sub = pay * s.price; return { U, pay, ad, sub, rev: ad + sub }; };
  const yen = n => `${n.toLocaleString('ja-JP')} 円`;
  const getB = () => { try { return +localStorage.getItem(KEY) || 0; } catch (e) { return 0; } };
  const MS = [
    ['rev', '3 つのつまみを動かして、1 か月の売上を 30 万円以上にしよう。'],
    ['keep', '今度は、利用者を 8,000 人以上に保ったまま、売上 20 万円以上をめざそう。'],
    ['quiz', '無料でできる範囲を「広い」にすると、有料プランに入る人はどうなる？', ['ふえる', 'へる', '変わらない'], 1]
  ];
  let st = null;
  const seg = (k, opts) => `<div class="fm-seg" role="group" data-g="${k}">${opts.map(([v, t]) => `<button type="button" data-v="${v}" aria-pressed="false">${t}</button>`).join('')}</div>`;
  const intro = () => {
    const b = getB();
    box.innerHTML = `<div class="fm-intro">
      <div class="fm-phone" aria-hidden="true"><span class="fm-notch"></span><span class="fm-app">無料</span><span class="fm-ad">広告</span><span class="fm-lock">有料</span></div>
      <div><p class="fm-kicker">タダなのに、なぜ会社はもうかる？</p><h3 class="fm-h">無料アプリは、どうもうける？</h3>
      <p class="fm-p">ゲームや動画のアプリには、無料で使えるものがたくさんあります。会社は、<b>広告</b>を見せたり、一部の機能だけを<b>有料プラン</b>にしたり（<b>フリーミアム</b>）してお金を得ています。でも、広告が多すぎたり、無料でできることが少なすぎたりすると、使う人は去っていきます。利用者 1 万人のアプリ（数字はたとえ）で、ちょうどいいバランスをさがそう。</p>
      <p class="fm-best">${b ? `ミッション <b>${b}</b> / 3 クリア` : 'はじめての実験'}</p>
      <button type="button" class="fm-go" data-a="start">アプリを動かす</button></div></div>`;
  };
  const start = () => {
    st = { m: 0, ok: 0, ads: 1, range: 'wide', price: 500, done: false };
    box.innerHTML = `<div class="fm-play">
      <div class="fm-mission" data-k="mis"></div>
      <div class="fm-ctl">
        <div><p>広告の量</p>${seg('ads', [0, 1, 2, 3, 4, 5].map(n => [n, n === 0 ? 'なし' : String(n)]))}</div>
        <div><p>無料でできる範囲</p>${seg('range', Object.entries(RANGE).map(([k, r]) => [k, r[0]]))}</div>
        <div><p>有料プランの値段（月）</p>${seg('price', [[300, '300 円'], [500, '500 円'], [1000, '1,000 円']])}</div>
      </div>
      <div class="fm-main">
        <div class="fm-screen"><div class="fm-scr" data-k="scr"></div><p class="fm-cap" data-k="cap"></p></div>
        <div class="fm-crowd"><p>利用者 <b data-k="u"></b><small>（1 つの印 ＝ 200 人）</small></p><div class="fm-dots" data-k="dots"></div><p class="fm-pay">有料プランの人 <b data-k="pay"></b></p></div>
      </div>
      <div class="fm-rev"><p>1 か月の売上 <b data-k="rev"></b></p><div class="fm-bar"><i class="is-ad" data-k="bad"></i><i class="is-sub" data-k="bsub"></i><span class="fm-goal" data-k="goal"></span></div><p class="fm-leg"><i class="is-ad"></i>広告 <b data-k="ad"></b>　<i class="is-sub"></i>有料プラン <b data-k="sub"></b></p></div>
      <div class="fm-ans" data-k="ans"></div>
      <p class="fm-fb" data-k="fb" aria-live="polite"></p>
      <button type="button" class="fm-go fm-next" data-a="next" hidden>次のミッション</button></div>`;
    mission(); draw();
  };
  const q = s => box.querySelector(`[data-k="${s}"]`);
  const MAXR = 400000;
  const draw = () => {
    const r = calc(st);
    box.querySelectorAll('[data-g]').forEach(g => g.querySelectorAll('[data-v]').forEach(b => b.setAttribute('aria-pressed', String(String(st[g.dataset.g]) === b.dataset.v))));
    q('scr').innerHTML = `<span class="fm-hd">あそびアプリ</span>${Array.from({ length: st.ads }, (_, i) => `<span class="fm-banner" style="--i:${i}">広告</span>`).join('')}<span class="fm-feat">${st.range === 'wide' ? '<i></i><i></i><i></i><i></i>' : st.range === 'mid' ? '<i></i><i></i><i class="is-lock"></i><i class="is-lock"></i>' : '<i></i><i class="is-lock"></i><i class="is-lock"></i><i class="is-lock"></i>'}</span>`;
    q('cap').textContent = RANGE[st.range][3];
    const n = Math.round(r.U / 200), np = Math.max(r.pay > 0 ? 1 : 0, Math.round(r.pay / 200));
    q('dots').innerHTML = Array.from({ length: 50 }, (_, i) => `<i class="${i >= n ? 'is-gone' : i < np ? 'is-pay' : ''}"></i>`).join('');
    q('u').textContent = `${r.U.toLocaleString('ja-JP')} 人`; q('pay').textContent = `${r.pay.toLocaleString('ja-JP')} 人`;
    q('rev').textContent = yen(r.rev); q('ad').textContent = yen(r.ad); q('sub').textContent = yen(r.sub);
    q('bad').style.width = `${(r.ad / MAXR * 100).toFixed(1)}%`; q('bsub').style.width = `${(r.sub / MAXR * 100).toFixed(1)}%`;
    const m = MS[st.m], goal = m[0] === 'rev' ? 300000 : m[0] === 'keep' ? 200000 : 0;
    q('goal').style.left = `${goal / MAXR * 100}%`; q('goal').hidden = !goal; q('goal').textContent = goal ? `${goal / 10000} 万円` : '';
    q('u').className = m[0] === 'keep' ? (r.U >= 8000 ? 'is-ok' : 'is-ng') : '';
    if (!st.done && m[0] === 'rev' && r.rev >= 300000) clear(true, `${yen(r.rev)}！ 広告をふやし、無料でできることをしぼると売上は上がります。でも利用者は ${r.U.toLocaleString('ja-JP')} 人まで減りました。使う人が減りすぎると、口コミで広がる力も弱くなります。`);
    if (!st.done && m[0] === 'keep' && r.U >= 8000 && r.rev >= 200000) clear(true, `利用者 ${r.U.toLocaleString('ja-JP')} 人で、売上 ${yen(r.rev)}。広告をひかえめにして、有料プランで稼ぐ形です。使う人を大切にしながらもうけるには、「お金を払ってもいい」と思える機能をつくることが大切です。`);
  };
  const mission = () => {
    const m = MS[st.m];
    st.done = false;
    q('mis').innerHTML = `<span class="fm-mno">ミッション ${st.m + 1} / 3</span><b>${m[1]}</b>`;
    q('mis').classList.remove('is-in'); void q('mis').offsetWidth; q('mis').classList.add('is-in');
    q('ans').innerHTML = m[2] ? m[2].map((t, k) => `<button type="button" data-o="${k}">${t}</button>`).join('') : '';
    q('fb').className = 'fm-fb'; q('fb').innerHTML = m[2] ? '' : 'ボタンを押して、組み合わせを変えてみよう。';
    box.querySelector('[data-a="next"]').hidden = true;
  };
  const clear = (ok, text) => {
    st.done = true; if (ok) st.ok++;
    q('fb').className = 'fm-fb ' + (ok ? 'is-ok' : 'is-ng');
    q('fb').innerHTML = `<b>${ok ? 'クリア！' : 'ざんねん'}</b>${text}`;
    const nx = box.querySelector('[data-a="next"]'); nx.hidden = false; nx.textContent = st.m + 1 < MS.length ? '次のミッション' : '結果を見る';
  };
  const TITLE = [[3, 'アプリ経営の名人', '極'], [2, 'バランスがわかる人', '良'], [1, 'アプリ会社の見習い', '見'], [0, 'これから覚えよう', '初']];
  const finish = () => {
    const s = st; st = null;
    const prev = getB(), best = s.ok > prev;
    try { if (best) localStorage.setItem(KEY, String(s.ok)); } catch (e) {}
    const ti = TITLE.findIndex(x => s.ok >= x[0]);
    box.innerHTML = `<div class="fm-end">
      <span class="fm-eseal" aria-hidden="true">${TITLE[ti][2]}</span>
      <p class="fm-big"><b>${s.ok}</b> / 3 クリア</p>
      <p class="fm-title">${TITLE[ti][1]}${best ? '<em>自己ベスト更新</em>' : prev ? `<small>自己ベスト ${prev} / 3</small>` : ''}</p>
      <div class="fm-three">
        <div><p>広告モデル</p><small>使う人は無料。広告を出したい会社がお金を払う。人が多いほど、広告の値打ちが上がる</small></div>
        <div><p>フリーミアム</p><small>基本は無料で、もっと便利な機能を有料に。無料で使う多くの人と、払う少しの人で成り立つ</small></div>
        <div><p>見えないねだん</p><small>お金を払わなくても、見る時間や、使い方のデータを差し出していることがある</small></div>
      </div>
      <div class="fm-sum"><p><b>無料のアプリを使うときは</b>「この会社は、どこでお金を得ているんだろう？」と考えてみよう。広告の時間、データの使われ方、有料へのさそい方。しくみがわかると、自分にとってちょうどいい使い方を選べます。<a href="glossary.html#freemium">フリーミアム</a>・<a href="glossary.html#business-model">ビジネスモデル</a>（用語辞典）・<a href="quiz.html#subsc">サブスクと買い切り</a></p></div>
      <button type="button" class="fm-go" data-a="start">もう一度、アプリを動かす</button></div>`;
    window.AZAKEI_TALK && window.AZAKEI_TALK(box.querySelector('.fm-end'), 'muryo', ti, TITLE.length);
  };
  box.addEventListener('click', e => {
    const v = e.target.closest('[data-v]');
    if (v && st) { const g = v.closest('[data-g]').dataset.g; st[g] = g === 'range' ? v.dataset.v : +v.dataset.v; draw(); return; }
    const o = e.target.closest('[data-o]');
    if (o && st && !st.done) { const m = MS[st.m], k = +o.dataset.o; box.querySelectorAll('[data-o]').forEach((b, j) => { b.disabled = true; if (j === m[3]) b.classList.add('is-ok'); else if (j === k) b.classList.add('is-ng'); }); clear(k === m[3], '無料でほとんど何でもできると、お金を払う理由がへるので、有料プランに入る人は少なくなります（この実験では 3% → 1%）。そのかわり使う人は多くなります。無料の範囲をどこまでにするかが、フリーミアムのいちばんの悩みどころです。'); return; }
    const a = e.target.closest('[data-a]'); if (!a) return;
    if (a.dataset.a === 'start') start();
    else if (a.dataset.a === 'next' && st && st.done) { st.m++; if (st.m >= MS.length) finish(); else { mission(); draw(); } }
  });
  intro();
})();
