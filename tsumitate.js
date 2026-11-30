/* ================================================================
   tsumitate.js — 経済ラボ：つみたてか、タイミングか（積立投資・ドルコスト平均法・近づいてから読みこむ）
   ・5 年（60 か月）のあいだ、毎月 1 万円がたまる。値段のグラフが 1 か月ずつ進み、「いま買う」を押すと、たまったお金で買う
   ・同じ値動きで、毎月 1 万円ずつ自動で買う「つみたて」と、最初にまとめて 60 万円買う「一括」とくらべる
   ・とちゅうで暴落がある。安いときにたくさん買えるのが、つみたて（ドルコスト平均法）のしくみ
   ・値動きは毎回つくりなおすたとえ。実際の投資では、元本が減ることもある（投資をすすめるものではない）
   ・自己ベストは azakei_tsumitate（つみたてとくらべた割合・%）。見た目は tsumitate.css（このファイルが読みこむ）
   ================================================================ */
(function () {
  const box = document.querySelector('[data-tsumitate]');
  if (!box || box.dataset.ready) return;
  box.dataset.ready = '1';
  if (!document.querySelector('link[href^="tsumitate.css"]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'tsumitate.css?v=' + ((document.currentScript && document.currentScript.src.split('v=')[1]) || '1'); document.head.appendChild(l); }
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const KEY = 'azakei_tsumitate', M = 60, ADD = 10000;
  const best = () => { try { return +localStorage.getItem(KEY) || 0; } catch (e) { return 0; } };
  const man = n => `${(Math.round(n / 1000) / 10).toLocaleString()} 万円`;
  // 値動きをつくる：ゆるやかに上がりながらゆれる。20〜28 か月目のどこかで暴落し、その後ゆっくり回復
  const path = () => {
    const p = [100], crash = 20 + (Math.random() * 8 | 0);
    for (let m = 1; m < M; m++) {
      let g = 1.006 + (Math.random() - .5) * .08;
      if (m >= crash && m < crash + 4) g = .9 + (Math.random() - .5) * .04;
      if (m >= crash + 4 && m < crash + 16) g += .02;
      p.push(Math.max(30, p[m - 1] * g));
    }
    return { p, crash };
  };
  let st = null, tick = 0;
  const intro = () => {
    const b = best();
    box.innerHTML = `<div class="ts-intro">
      <svg class="ts-demo" viewBox="0 0 160 80" aria-hidden="true"><polyline points="0,60 20,52 40,56 60,40 80,62 100,44 120,30 140,36 160,18"/><circle cx="80" cy="62" r="5"/></svg>
      <div><p class="ts-kicker">5 年・60 か月</p><h3 class="ts-h">つみたてか、タイミングか</h3>
      <p class="ts-p">毎月 1 万円ずつ、お金がたまります。値段のグラフが 1 か月ずつ進むので、「安い！」と思ったときに<b>「いま買う」</b>を押そう。たまったお金で、その月の値段で買えます。同じ値動きで、毎月 1 万円ずつ自動で買う<b>「つみたて」</b>に勝てるかな？ とちゅうで大きな値下がりもあります。値動きはたとえで、投資をすすめるものではありません。</p>
      <p class="ts-best">${b ? `自己ベスト つみたての <b>${b}%</b>` : 'はじめての挑戦'}</p>
      <button type="button" class="ts-go" data-a="start">5 年をはじめる</button></div></div>`;
  };
  const W = 600, H = 220, L = 34, R = 590, T = 12, B = 196;
  const start = () => {
    const { p, crash } = path();
    st = { p, crash, m: 0, cash: 0, units: 0, buys: [], auto: 0, autoCost: 0, done: false };
    const mx = Math.max(...p) * 1.08;
    st.x = m => L + m / (M - 1) * (R - L); st.y = v => B - v / mx * (B - T);
    let grid = '';
    for (let v = 0; v <= mx; v += 50) grid += `<line class="ts-gr" x1="${L}" x2="${R}" y1="${st.y(v).toFixed(1)}" y2="${st.y(v).toFixed(1)}"/><text class="ts-tk" x="${L - 5}" y="${(st.y(v) + 4).toFixed(1)}">${v}</text>`;
    for (let y = 1; y <= 5; y++) grid += `<line class="ts-gr is-v" x1="${st.x(y * 12 - 1).toFixed(1)}" x2="${st.x(y * 12 - 1).toFixed(1)}" y1="${T}" y2="${B}"/><text class="ts-lb" x="${st.x(y * 12 - 1).toFixed(1)}" y="${B + 16}">${y} 年</text>`;
    box.innerHTML = `<div class="ts-play">
      <div class="ts-top"><span>経過 <b data-k="m">0</b> か月</span><span>いまの値段 <b data-k="p">100</b></span><span class="ts-cash">たまったお金 <b data-k="cash">0 万円</b></span></div>
      <p class="ts-news" data-k="news" aria-live="polite">毎月 1 万円ずつ、お金がたまっていきます。</p>
      <svg class="ts-svg" viewBox="0 0 ${W} ${H + 8}" role="img" aria-label="値段のグラフ">${grid}<polyline class="ts-line" data-k="line" points=""/><g data-k="dots"></g><circle class="ts-now" data-k="now" r="6" cx="${st.x(0)}" cy="${st.y(100)}"/></svg>
      <div class="ts-ctrl"><button type="button" class="ts-buy" data-a="buy" disabled>いま買う<small data-k="bl">（0 万円ぶん）</small></button>
        <p class="ts-mine">あなたが持っている量 <b data-k="u">0</b> 口</p></div></div>`;
    clearInterval(tick);
    tick = setInterval(step, reduce ? 60 : 320);
  };
  const K = k => box.querySelector(`[data-k="${k}"]`);
  const step = () => {
    if (!st || st.done) return;
    const m = st.m, price = st.p[m];
    st.cash += ADD; st.auto += ADD / price; st.autoCost += ADD;
    const pts = st.p.slice(0, m + 1).map((v, i) => `${st.x(i).toFixed(1)},${st.y(v).toFixed(1)}`).join(' ');
    K('line').setAttribute('points', pts);
    const now = K('now'); now.setAttribute('cx', st.x(m)); now.setAttribute('cy', st.y(price));
    K('m').textContent = m + 1; K('p').textContent = Math.round(price); K('cash').textContent = man(st.cash);
    K('bl').textContent = `（${man(st.cash)}ぶん）`; box.querySelector('[data-a="buy"]').disabled = st.cash <= 0;
    if (m === st.crash) { K('news').textContent = 'ニュース：世界の景気が悪くなり、値段が大きく下がりはじめました！'; K('news').classList.add('is-alert'); }
    else if (m === st.crash + 6) { K('news').textContent = 'ニュース：景気がもちなおしはじめた、という声も。'; K('news').classList.remove('is-alert'); }
    st.m++;
    if (st.m >= M) finish();
  };
  const buy = () => {
    if (!st || st.done || st.cash <= 0) return;
    const m = Math.max(0, st.m - 1), price = st.p[m];
    st.units += st.cash / price; st.buys.push({ m, price, amt: st.cash }); st.cash = 0;
    K('dots').insertAdjacentHTML('beforeend', `<circle class="ts-dot" cx="${st.x(m).toFixed(1)}" cy="${st.y(price).toFixed(1)}" r="5"/>`);
    K('cash').textContent = man(0); K('u').textContent = Math.round(st.units).toLocaleString(); K('bl').textContent = '（0 万円ぶん）';
    box.querySelector('[data-a="buy"]').disabled = true;
    const b = box.querySelector('.ts-buy'); b.classList.remove('is-pop'); void b.offsetWidth; b.classList.add('is-pop');
  };
  const TITLE = [[105, 'タイミングの達人', '極'], [98, 'つみたてといい勝負', '良'], [90, 'もう少しでつみたて', '見'], [0, 'つみたての強さを知った', '初']];
  const finish = () => {
    clearInterval(tick); st.done = true; box.querySelector('[data-a="buy"]').disabled = true;
    const last = st.p[M - 1], you = st.units * last + st.cash, auto = st.auto * last, lump = (ADD * M / st.p[0]) * last;
    const rate = Math.round(you / auto * 100), prev = best(), isBest = rate > prev;
    if (isBest) try { localStorage.setItem(KEY, String(rate)); } catch (e) {}
    const avgYou = st.buys.length ? st.buys.reduce((a, b) => a + b.amt, 0) / st.units : 0, avgAuto = st.autoCost / st.auto;
    const ti = TITLE.findIndex(t => rate >= t[0]);
    const mx = Math.max(you, auto, lump);
    box.querySelector('.ts-play').insertAdjacentHTML('beforeend', `<div class="ts-res">
      <p class="ts-rh">5 年たちました。払ったお金は、どれも 60 万円</p>
      <div class="ts-bars">
        <p class="is-me"><span>あなた</span><i style="--w:${(you / mx * 100).toFixed(1)}"></i><b>${man(you)}</b></p>
        <p><span>毎月つみたて</span><i style="--w:${(auto / mx * 100).toFixed(1)}"></i><b>${man(auto)}</b></p>
        <p><span>最初に一括</span><i style="--w:${(lump / mx * 100).toFixed(1)}"></i><b>${man(lump)}</b></p>
      </div>
      <p class="ts-avg">1 口を買った平均の値段：あなた <b>${avgYou ? Math.round(avgYou) : '−'}</b>・つみたて <b>${Math.round(avgAuto)}</b>（小さいほど、安く買えた）${st.cash > 0 ? `<br>使わずに残ったお金 ${man(st.cash)} もふくめています。` : ''}</p>
      <div class="ts-score"><span aria-hidden="true">${TITLE[ti][2]}</span><p><b>つみたての ${rate}%</b>${TITLE[ti][1]}${isBest && prev ? '<em>自己ベスト更新</em>' : prev ? `<small>自己ベスト ${prev}%</small>` : ''}</p></div>
      <div class="ts-sum">
        <div><span aria-hidden="true">積</span><p><b>つみたて（ドルコスト平均法）</b>毎月同じ金額で買うと、値段が安い月にはたくさん、高い月には少しだけ買えます。いつが安いかを当てなくても、平均の値段がならされます。<a href="glossary.html#dca">用語辞典へ</a></p></div>
        <div><span aria-hidden="true">時</span><p><b>タイミングを当てるのはむずかしい</b>暴落のときは「もっと下がるかも」とこわくなり、買えないことも。値動きは、だれにも正確には予想できません。</p></div>
      </div>
      <p class="ts-note">値動きは毎回つくりなおすたとえです。実際の投資では値段が下がったまま回復しないこともあり、元本が減ることがあります。この実験は、しくみを知るためのもので、投資をすすめるものではありません。<a href="glossary.html#tsumitate">積立投資（用語辞典）</a></p>
      <button type="button" class="ts-go" data-a="start">別の値動きで、もう一度</button></div>`);
    window.AZAKEI_TALK && window.AZAKEI_TALK(box.querySelector('.ts-res'), 'tsumitate', ti, TITLE.length);
  };
  box.addEventListener('click', e => {
    const a = e.target.closest('[data-a]'); if (!a || a.disabled) return;
    if (a.dataset.a === 'start') start(); else if (a.dataset.a === 'buy') buy();
  });
  intro();
})();
